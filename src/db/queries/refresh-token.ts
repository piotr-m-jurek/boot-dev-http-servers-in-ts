import { eq } from "drizzle-orm";
import { refreshTokens } from "../../schema.js";
import { db } from "../index.js";

export async function createRefreshToken({
	token,
	userId,
	expiresAt,
}: {
	userId: string;
	expiresAt: Date;
	token: string;
}) {
	const [result] = await db
		.insert(refreshTokens)
		.values({ userId, token, expiresAt })
		.returning();

	return result;
}

export async function getRefreshToken(token: string) {
	const results = await db
		.select()
		.from(refreshTokens)
		.where(eq(refreshTokens.token, token))
		.limit(1);

	if (results.length === 0) {
		return null;
	}

	return results[0];
}

export async function revokeRefreshToken(token: string) {
	await db
		.update(refreshTokens)
		.set({ revokedAt: new Date() })
		.where(eq(refreshTokens.token, token));
}
