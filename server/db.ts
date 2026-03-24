import { eq, desc, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, musics, InsertMusic, Music, ratings, InsertRating, contactMessages, InsertContactMessage, ContactMessage } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod", "bio", "socialTwitter", "socialInstagram", "socialGithub", "socialLinkedin"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Music queries
export async function getAllMusics() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(musics).orderBy(desc(musics.createdAt));
}

export async function getMusicById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(musics).where(eq(musics.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createMusic(music: InsertMusic) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(musics).values(music);
  return result;
}

export async function updateMusic(id: number, updates: Partial<InsertMusic>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(musics).set(updates).where(eq(musics.id, id));
}

export async function deleteMusic(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(musics).where(eq(musics.id, id));
}

// Rating queries
export async function getRatingsByMusicId(musicId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(ratings).where(eq(ratings.musicId, musicId)).orderBy(desc(ratings.createdAt));
}

export async function createRating(rating: InsertRating) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(ratings).values(rating);
}

export async function getRatingByMusicAndEmail(musicId: number, visitorEmail: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(ratings).where(
    and(eq(ratings.musicId, musicId), eq(ratings.visitorEmail, visitorEmail))
  ).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateRating(id: number, updates: Partial<InsertRating>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(ratings).set(updates).where(eq(ratings.id, id));
}

export async function getAverageRating(musicId: number) {
  const db = await getDb();
  if (!db) return 0;
  const allRatings = await getRatingsByMusicId(musicId);
  if (allRatings.length === 0) return 0;
  const sum = allRatings.reduce((acc, r) => acc + r.rating, 0);
  return sum / allRatings.length;
}

// Contact Message queries
export async function createContactMessage(message: InsertContactMessage) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(contactMessages).values(message);
}

export async function getAllContactMessages() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt));
}

export async function getContactMessageById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(contactMessages).where(eq(contactMessages.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function markContactMessageAsRead(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(contactMessages).set({ read: true }).where(eq(contactMessages.id, id));
}

export async function deleteContactMessage(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(contactMessages).where(eq(contactMessages.id, id));
}
