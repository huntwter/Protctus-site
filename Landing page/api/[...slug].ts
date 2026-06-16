import express from "express";
import cors from "cors";
import { registerRoutes } from "../Backend/server/routes";

const app = express();
app.use(cors({ origin: true, credentials: true }));

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Initialize the routes onto the Express app synchronously
registerRoutes(app);

// Default error handler for API routes
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const status = err.status || err.statusCode || 500;
  const message = err.message || "Internal Server Error";
  console.error("Vercel Serverless Express error handler caught:", err);
  
  if (!res.headersSent) {
    res.status(status).json({ message });
  }
});

// Export the app for Vercel's serverless function handler
export default app;
