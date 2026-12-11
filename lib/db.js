import { neon } from '@neondatabase/serverless';

let client = null;

// Created on first use (not at import time), so `next build` works without DATABASE_URL
export function sql(strings, ...values) {
  if (!client) client = neon(process.env.DATABASE_URL);
  return client(strings, ...values);
}

export async function ensureSchema() {
  await sql`CREATE TABLE IF NOT EXISTS videos (
    id SERIAL PRIMARY KEY,
    topic TEXT NOT NULL,
    title TEXT NOT NULL,
    script TEXT NOT NULL,
    description TEXT,
    tags TEXT,
    status TEXT NOT NULL DEFAULT 'draft',
    youtube_id TEXT,
    video_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
  )`;
  await sql`CREATE TABLE IF NOT EXISTS channel_stats (
    id SERIAL PRIMARY KEY,
    subscribers BIGINT,
    views BIGINT,
    video_count INT,
    recorded_at TIMESTAMPTZ DEFAULT NOW()
  )`;
}
