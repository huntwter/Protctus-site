import { type Waitlist, type InsertWaitlist, waitlist, type OfferUser, type InsertOfferUser, offerUsers, type Contact, type InsertContact, contacts, type Blog, type InsertBlog, blogs } from "@shared/schema";
import { db } from "../db/index";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  addToWaitlist(data: InsertWaitlist): Promise<Waitlist>;
  getWaitlistByEmail(email: string): Promise<Waitlist | undefined>;
  addOfferUser(data: InsertOfferUser): Promise<OfferUser>;
  getOfferUserByEmail(email: string): Promise<OfferUser | undefined>;
  addContact(data: InsertContact): Promise<Contact>;
  getBlogs(): Promise<Blog[]>;
  getBlogBySlug(slug: string): Promise<Blog | undefined>;
  saveBlog(data: InsertBlog): Promise<Blog>;
}

export class DbStorage implements IStorage {
  async addToWaitlist(data: InsertWaitlist): Promise<Waitlist> {
    const [entry] = await db.insert(waitlist).values(data).returning();
    return entry;
  }

  async getWaitlistByEmail(email: string): Promise<Waitlist | undefined> {
    const [entry] = await db.select().from(waitlist).where(eq(waitlist.email, email));
    return entry;
  }

  async addOfferUser(data: InsertOfferUser): Promise<OfferUser> {
    const [entry] = await db.insert(offerUsers).values(data).returning();
    return entry;
  }

  async getOfferUserByEmail(email: string): Promise<OfferUser | undefined> {
    const [entry] = await db.select().from(offerUsers).where(eq(offerUsers.email, email));
    return entry;
  }

  async addContact(data: InsertContact): Promise<Contact> {
    const [entry] = await db.insert(contacts).values(data).returning();
    return entry;
  }

  async getBlogs(): Promise<Blog[]> {
    return await db.select().from(blogs).orderBy(desc(blogs.updatedAt));
  }

  async getBlogBySlug(slug: string): Promise<Blog | undefined> {
    const [entry] = await db.select().from(blogs).where(eq(blogs.slug, slug));
    return entry;
  }

  async saveBlog(data: InsertBlog): Promise<Blog> {
    const [entry] = await db.insert(blogs)
      .values(data)
      .onConflictDoUpdate({
        target: blogs.slug,
        set: {
          title: data.title,
          excerpt: data.excerpt,
          content: data.content,
          image: data.image,
          updatedAt: new Date(),
        }
      })
      .returning();
    return entry;
  }
}

export const storage = new DbStorage();
