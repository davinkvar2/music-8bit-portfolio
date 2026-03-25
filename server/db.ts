import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertAdmin, admins, musics, ratings, contactMessages } from "../drizzle/schema";
import { ENV } from './_core/env';
import bcrypt from 'bcrypt';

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

/**
 * Admin Authentication Functions
 */

export async function createAdmin(email: string, password: string, name: string): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  // Hash password with bcrypt (salt rounds = 12 for security)
  const passwordHash = await bcrypt.hash(password, 12);

  try {
    await db.insert(admins).values({
      email,
      passwordHash,
      name,
    });
  } catch (error) {
    console.error("[Database] Failed to create admin:", error);
    throw error;
  }
}

export async function getAdminByEmail(email: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get admin: database not available");
    return undefined;
  }

  try {
    const result = await db.select().from(admins).where(eq(admins.email, email)).limit(1);
    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to get admin:", error);
    throw error;
  }
}

export async function getAdminById(id: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get admin: database not available");
    return undefined;
  }

  try {
    const result = await db.select().from(admins).where(eq(admins.id, id)).limit(1);
    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to get admin:", error);
    throw error;
  }
}

export async function verifyAdminPassword(email: string, password: string): Promise<boolean> {
  const admin = await getAdminByEmail(email);
  if (!admin) {
    return false;
  }

  try {
    return await bcrypt.compare(password, admin.passwordHash);
  } catch (error) {
    console.error("[Database] Failed to verify password:", error);
    return false;
  }
}

export async function updateAdminLastSignedIn(adminId: number): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    await db.update(admins)
      .set({ lastSignedIn: new Date() })
      .where(eq(admins.id, adminId));
  } catch (error) {
    console.error("[Database] Failed to update last signed in:", error);
    throw error;
  }
}

export async function updateAdminProfile(
  adminId: number,
  data: {
    name?: string;
    bio?: string;
    socialTwitter?: string;
    socialInstagram?: string;
    socialGithub?: string;
    socialLinkedin?: string;
  }
): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    await db.update(admins)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(admins.id, adminId));
  } catch (error) {
    console.error("[Database] Failed to update admin profile:", error);
    throw error;
  }
}

/**
 * Music Management Functions
 */

export async function createMusic(data: {
  title: string;
  description?: string;
  tags?: string;
  audioUrl: string;
  audioKey: string;
  coverImageUrl?: string;
  coverImageKey?: string;
  duration?: number;
}) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    const result = await db.insert(musics).values(data);
    return result;
  } catch (error) {
    console.error("[Database] Failed to create music:", error);
    throw error;
  }
}

export async function getAllMusics() {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get musics: database not available");
    return [];
  }

  try {
    return await db.select().from(musics);
  } catch (error) {
    console.error("[Database] Failed to get musics:", error);
    throw error;
  }
}

export async function getMusicById(id: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get music: database not available");
    return undefined;
  }

  try {
    const result = await db.select().from(musics).where(eq(musics.id, id)).limit(1);
    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to get music:", error);
    throw error;
  }
}

export async function updateMusic(id: number, data: Partial<typeof musics.$inferInsert>) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    await db.update(musics)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(musics.id, id));
  } catch (error) {
    console.error("[Database] Failed to update music:", error);
    throw error;
  }
}

export async function deleteMusic(id: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    await db.delete(musics).where(eq(musics.id, id));
  } catch (error) {
    console.error("[Database] Failed to delete music:", error);
    throw error;
  }
}

/**
 * Rating Functions
 */

export async function createRating(data: {
  musicId: number;
  visitorEmail: string;
  rating: number;
  comment?: string;
}) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    await db.insert(ratings).values(data);
  } catch (error) {
    console.error("[Database] Failed to create rating:", error);
    throw error;
  }
}

export async function getRatingsByMusicId(musicId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get ratings: database not available");
    return [];
  }

  try {
    return await db.select().from(ratings).where(eq(ratings.musicId, musicId));
  } catch (error) {
    console.error("[Database] Failed to get ratings:", error);
    throw error;
  }
}

export async function getAverageRating(musicId: number): Promise<number> {
  const musicRatings = await getRatingsByMusicId(musicId);
  if (musicRatings.length === 0) return 0;

  const sum = musicRatings.reduce((acc, r) => acc + r.rating, 0);
  return Math.round((sum / musicRatings.length) * 10) / 10;
}

/**
 * Contact Message Functions
 */

export async function createContactMessage(data: {
  visitorName: string;
  visitorEmail: string;
  subject: string;
  message: string;
}) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    await db.insert(contactMessages).values(data);
  } catch (error) {
    console.error("[Database] Failed to create contact message:", error);
    throw error;
  }
}

export async function getAllContactMessages() {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get contact messages: database not available");
    return [];
  }

  try {
    return await db.select().from(contactMessages);
  } catch (error) {
    console.error("[Database] Failed to get contact messages:", error);
    throw error;
  }
}

export async function markContactMessageAsRead(id: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    await db.update(contactMessages)
      .set({ read: true })
      .where(eq(contactMessages.id, id));
  } catch (error) {
    console.error("[Database] Failed to mark message as read:", error);
    throw error;
  }
}
