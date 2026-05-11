import { asc, eq } from "drizzle-orm";
import { chirps, type NewChirp } from "../../schema.js";
import { db } from "../index.js";

export async function createChirp(chirp: NewChirp) {
	const [result] = await db.insert(chirps).values(chirp).returning();
	return result;
}

export async function getAllChirps() {
	return db.select().from(chirps).orderBy(asc(chirps.createdAt));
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
