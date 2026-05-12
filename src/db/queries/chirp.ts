import { asc, desc, eq } from "drizzle-orm";
import { chirps, type NewChirp } from "../../schema.js";
import { db } from "../index.js";
import { authUid } from "drizzle-orm/supabase";

export async function createChirp(chirp: NewChirp) {
	const [result] = await db.insert(chirps).values(chirp).returning();
	return result;
}

export async function getAllChirps(payload: {
	authorId?: string;
	ascending?: boolean;
}) {
	return db
		.select()
		.from(chirps)
		.orderBy(payload.ascending ? asc(chirps.createdAt) : desc(chirps.createdAt))
		.where(payload.authorId ? eq(chirps.userId, payload.authorId) : undefined);
}

export async function getChirpsByAuthorId(authorId: string) {
	return db
		.select()
		.from(chirps)
		.orderBy(asc(chirps.createdAt))
		.where(eq(chirps.userId, authorId));
}

export async function getChirpById(id: string) {
	const results = await db.select().from(chirps).where(eq(chirps.id, id));
	if (!results.length) {
		return null;
	}
	return results[0];
}

export async function deleteChirpById(id: string) {
	const results = await db.delete(chirps).where(eq(chirps.id, id)).returning();
	if (!results.length) {
		return null;
	}

	return results[0];
}
