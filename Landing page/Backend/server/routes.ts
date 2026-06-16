import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertWaitlistSchema, insertOfferUserSchema, insertContactSchema, insertBlogSchema } from "@shared/schema";
import { fromZodError } from "zod-validation-error";

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/waitlist", async (req, res) => {
    try {
      const validation = insertWaitlistSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({
          error: fromZodError(validation.error).toString(),
        });
      }

      const existing = await storage.getWaitlistByEmail(validation.data.email);
      
      if (existing) {
        return res.status(409).json({
          error: "This email is already on the waitlist",
        });
      }

      const entry = await storage.addToWaitlist(validation.data);
      
      return res.status(201).json(entry);
    } catch (error) {
      console.error("Error adding to waitlist:", error);
      return res.status(500).json({
        error: "Failed to join waitlist. Please try again.",
      });
    }
  });

  app.post("/api/offer-users", async (req, res) => {
    try {
      const validation = insertOfferUserSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({
          error: fromZodError(validation.error).toString(),
        });
      }

      const existing = await storage.getOfferUserByEmail(validation.data.email);
      
      if (existing) {
        // If already registered, we can return success so they can still download
        return res.status(200).json({
          message: "Already registered for the offer",
          entry: existing
        });
      }

      const entry = await storage.addOfferUser(validation.data);
      
      return res.status(201).json(entry);
    } catch (error) {
      console.error("Error adding offer user:", error);
      return res.status(500).json({
        error: "Failed to register for offer. Please try again.",
      });
    }
  });

  app.post("/api/contact", async (req, res) => {
    try {
      const validation = insertContactSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({
          error: fromZodError(validation.error).toString(),
        });
      }

      const entry = await storage.addContact(validation.data);
      
      return res.status(201).json({ message: "Contact message sent successfully" });
    } catch (error) {
      console.error("Error processing contact message:", error);
      return res.status(500).json({
        error: "Failed to send message. Please try again.",
      });
    }
  });

  app.get("/api/blogs", async (req, res) => {
    try {
      const blogsList = await storage.getBlogs();
      res.json(blogsList);
    } catch (error) {
      console.error("Error fetching blogs:", error);
      res.status(500).json({ error: "Failed to fetch blogs" });
    }
  });

  app.get("/api/blogs/:slug", async (req, res) => {
    try {
      const blog = await storage.getBlogBySlug(req.params.slug);
      if (!blog) {
        return res.status(404).json({ error: "Blog not found" });
      }
      res.json(blog);
    } catch (error) {
      console.error("Error fetching blog:", error);
      res.status(500).json({ error: "Failed to fetch blog" });
    }
  });

  app.post("/api/blogs", async (req, res) => {
    try {
      const validation = insertBlogSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({
          error: fromZodError(validation.error).toString(),
        });
      }
      const entry = await storage.saveBlog(validation.data);
      res.status(201).json(entry);
    } catch (error: any) {
      console.error("Error saving blog:", error);
      res.status(500).json({ error: "Failed to save blog", details: error.message });
    }
  });

  app.get("/sitemap.xml", async (req, res) => {
    try {
      // Base static routes
      const staticUrls = ["", "/features", "/terms", "/privacy", "/refund", "/contact", "/blog"];
      let sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;

      staticUrls.forEach((url) => {
        sitemap += `
  <url>
    <loc>https://protctus.com${url}</loc>
    <changefreq>weekly</changefreq>
    <priority>${url === "" ? "1.0" : "0.8"}</priority>
  </url>`;
      });

      // Fetch dynamic blogs from Supabase Postgres
      const blogsList = await storage.getBlogs();
      blogsList.forEach((blog) => {
        const updateTime = blog.updatedAt ? blog.updatedAt.toISOString() : new Date().toISOString();
        sitemap += `
  <url>
    <loc>https://protctus.com/blogs/${blog.slug}</loc>
    <lastmod>${updateTime}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`;
      });

      sitemap += `
</urlset>`;

      res.header("Content-Type", "application/xml");
      res.send(sitemap);
    } catch (error) {
      console.error("Error generating sitemap:", error);
      res.status(500).send("Error generating sitemap");
    }
  });

  app.get("/robots.txt", (req, res) => {
    const robotsTxt = `User-agent: *
Allow: /

Sitemap: https://protctus.com/sitemap.xml`;
    res.header("Content-Type", "text/plain");
    res.send(robotsTxt);
  });

  const httpServer = createServer(app);

  return httpServer;
}
