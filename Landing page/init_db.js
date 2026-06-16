import pg from 'pg';
import { config } from 'dotenv';
config();

const { Client } = pg;
const client = new Client({
  connectionString: process.env.DATABASE_URL,
});

async function run() {
  await client.connect();
  console.log("Connected to Supabase.");

  const sql = `
  CREATE TABLE IF NOT EXISTS "blogs" (
    "id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "slug" text NOT NULL,
    "title" text NOT NULL,
    "excerpt" text,
    "content" text NOT NULL,
    "image" text,
    "updated_at" timestamp DEFAULT now() NOT NULL,
    CONSTRAINT "blogs_slug_unique" UNIQUE("slug")
  );
  
  CREATE TABLE IF NOT EXISTS "contacts" (
    "id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "name" text NOT NULL,
    "email" text NOT NULL,
    "message" text NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL
  );
  
  CREATE TABLE IF NOT EXISTS "offer_users" (
    "id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "email" text NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    CONSTRAINT "offer_users_email_unique" UNIQUE("email")
  );
  
  CREATE TABLE IF NOT EXISTS "waitlist" (
    "id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "email" text NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    CONSTRAINT "waitlist_email_unique" UNIQUE("email")
  );
  `;

  await client.query(sql);
  console.log("Tables created successfully.");
  await client.end();
}

run().catch(console.error);
