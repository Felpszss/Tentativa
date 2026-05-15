import * as SQLite from 'expo-sqlite';
import { Category, Quote } from '../types';
import quotesData from '../data/quotes.json';

const DB_NAME = 'avance_quotes.db';
let db: SQLite.SQLiteDatabase | null = null;

function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.floor(diff / oneDay);
}

async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;
  db = await SQLite.openDatabaseAsync(DB_NAME);
  return db;
}

export const QuoteService = {
  async initialize(): Promise<void> {
    const database = await getDatabase();

    await database.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS quotes (
        id INTEGER PRIMARY KEY,
        character TEXT NOT NULL,
        anime TEXT NOT NULL,
        category TEXT NOT NULL,
        quote_pt TEXT NOT NULL,
        quote_en TEXT NOT NULL,
        quote_es TEXT NOT NULL,
        quote_ja TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS db_meta (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);

    const seedRow = await database.getFirstAsync<{ value: string }>(
      "SELECT value FROM db_meta WHERE key = 'seeded'"
    );

    if (!seedRow) {
      await this.seedDatabase(database);
      await database.runAsync(
        "INSERT INTO db_meta (key, value) VALUES ('seeded', 'true')"
      );
    }
  },

  async seedDatabase(database: SQLite.SQLiteDatabase): Promise<void> {
    const rawData = quotesData as Array<{
      id: number;
      character: string;
      anime: string;
      category: string;
      quote_pt: string;
      quote_en: string;
      quote_es: string;
      quote_ja: string;
    }>;

    for (const quote of rawData) {
      await database.runAsync(
        `INSERT OR REPLACE INTO quotes
          (id, character, anime, category, quote_pt, quote_en, quote_es, quote_ja)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          quote.id,
          quote.character,
          quote.anime,
          quote.category,
          quote.quote_pt,
          quote.quote_en,
          quote.quote_es,
          quote.quote_ja,
        ]
      );
    }
  },

  async getAllQuotes(): Promise<Quote[]> {
    const database = await getDatabase();
    const rows = await database.getAllAsync<Quote>('SELECT * FROM quotes ORDER BY id ASC');
    return rows;
  },

  async getQuotesByCategory(category: Category): Promise<Quote[]> {
    const database = await getDatabase();
    const rows = await database.getAllAsync<Quote>(
      'SELECT * FROM quotes WHERE category = ? ORDER BY id ASC',
      [category]
    );
    return rows;
  },

  async getTodaysQuote(category: Category): Promise<Quote | null> {
    const quotes = await this.getQuotesByCategory(category);

    if (quotes.length === 0) {
      const allQuotes = await this.getAllQuotes();
      if (allQuotes.length === 0) return null;
      const dayOfYear = getDayOfYear(new Date());
      const index = dayOfYear % allQuotes.length;
      return allQuotes[index];
    }

    const dayOfYear = getDayOfYear(new Date());
    const index = dayOfYear % quotes.length;
    return quotes[index];
  },

  async getQuoteById(id: number): Promise<Quote | null> {
    const database = await getDatabase();
    const row = await database.getFirstAsync<Quote>(
      'SELECT * FROM quotes WHERE id = ?',
      [id]
    );
    return row ?? null;
  },

  async getBookmarkedQuotes(bookmarkIds: number[]): Promise<Quote[]> {
    if (bookmarkIds.length === 0) return [];
    const database = await getDatabase();
    const placeholders = bookmarkIds.map(() => '?').join(',');
    const rows = await database.getAllAsync<Quote>(
      `SELECT * FROM quotes WHERE id IN (${placeholders}) ORDER BY id ASC`,
      bookmarkIds
    );
    return rows;
  },
};
