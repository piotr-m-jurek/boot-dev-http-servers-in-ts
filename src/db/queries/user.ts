import { eq } from "drizzle-orm";
import { type NewUser, type RefreshToken, users } from "../../schema.js";
import { db } from "../index.js";

export async function createUser(user: NewUser) {
	const [result] = await db
		.insert(users)
		.values(user)
		.onConflictDoNothing()
		.returning();
	return result;
}

export async function updateUser(
	userId: string,
	payload: Partial<Pick<NewUser, "email" | "hashedPassword">>,
) {
	const results = await db
		.update(users)
		.set({ email: payload.email, hashedPassword: payload.hashedPassword })
		.where(eq(users.id, userId))
		.returning();

	if (!results.length) {
		return null;
	}

	return results[0];
}

export async function updateUserRed(userId: string, isChirpyRed: boolean) {
	const results = await db
		.update(users)
		.set({ isChirpyRed })
		.where(eq(users.id, userId))
		.returning();

	if (!results.length) {
		return null;
	}

	return results[0];
}

export async function deleteUsers() {
	await db.delete(users);
}

export async function getUserByEmail(email: string) {
	const results = await db.select().from(users).where(eq(users.email, email));
	if (!results.length) {
		return null;
	}

	return results[0];
}

export async function getUserFromRefreshToken(refreshToken: RefreshToken) {
	const results = await db
		.select()
		.from(users)
		.where(eq(users.id, refreshToken.userId));

	if (!results.length) {
		return null;
	}

	return results[0];
}
