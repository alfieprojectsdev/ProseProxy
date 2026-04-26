import { NextApiRequest, NextApiResponse } from 'next';
import Database from 'better-sqlite3';
import path from 'path';
import { fetchAndExtractChapter } from '../../src/lib/extractor';

const dbPath = path.join(process.cwd(), 'novels.db');

function initDb() {
  const db = new Database(dbPath);
  db.prepare(`
    CREATE TABLE IF NOT EXISTS chapters (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      url TEXT UNIQUE,
      title TEXT,
      content TEXT,
      word_count INTEGER,
      next_chapter_url TEXT,
      fetched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `).run();
  
  // Migration: add next_chapter_url if it doesn't exist
  try {
    db.prepare('ALTER TABLE chapters ADD COLUMN next_chapter_url TEXT').run();
  } catch (e) {
    // Column already exists
  }
  
  return db;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { url } = req.body;
  if (!url) {
    return res.status(400).json({ error: 'URL is required' });
  }

  const db = initDb();

  try {
    // 1. Check Cache
    const cached = db.prepare('SELECT * FROM chapters WHERE url = ?').get(url) as any;
    if (cached) {
      db.close();
      return res.status(200).json(cached);
    }

    // 2. Fetch and Extract
    const { title, htmlContent, wordCount, nextChapterUrl } = await fetchAndExtractChapter(url);

    // 3. Save to Cache
    db.prepare(`
      INSERT INTO chapters (url, title, content, word_count, next_chapter_url)
      VALUES (?, ?, ?, ?, ?)
    `).run(url, title, htmlContent, wordCount, nextChapterUrl);

    const newChapter = db.prepare('SELECT * FROM chapters WHERE url = ?').get(url);
    db.close();

    return res.status(200).json(newChapter);

  } catch (error: any) {
    db.close();
    console.error('API Error:', error);
    return res.status(500).json({ error: error.message || 'Failed to process chapter' });
  }
}
