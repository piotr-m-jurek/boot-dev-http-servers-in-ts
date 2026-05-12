import { defineRelations } from "drizzle-orm";
import {
	boolean,
	pgTable,
	timestamp,
	uuid,
	varchar,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
	id: uuid("id").primaryKey().defaultRandom(),
	createdAt: timestamp("created_at").notNull().defaultNow(),
	updatedAt: timestamp("updated_at")
		.notNull()
		.defaultNow()
		.$onUpdate(() => new Date()),
	email: varchar("email", { length: 256 }).unique().notNull(),
	hashedPassword: varchar("hashed_password", { length: 256 })
		.notNull()
		.default("unset"),
	isChirpyRed: boolean("is_chirpy_red").notNull().default(false),
});
export type NewUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

export const chirps = pgTable("chirps", {
	id: uuid("id").primaryKey().defaultRandom(),
	createdAt: timestamp("created_at").notNull().defaultNow(),
	updatedAt: timestamp("updated_at")
		.notNull()
		.defaultNow()
		.$onUpdate(() => new Date()),
	body: varchar("body", { length: 140 }).notNull(),
	userId: uuid("user_id")
		.references(() => users.id, { onDelete: "cascade" })
		.notNull(),
});

export type NewChirp = typeof chirps.$inferInsert;

export const refreshTokens = pgTable("refresh_tokens", {
	token: varchar("token", { length: 256 }).primaryKey(),
	createdAt: timestamp("created_at").notNull().defaultNow(),
	updatedAt: timestamp("updated_at")
		.notNull()
		.defaultNow()
		.$onUpdate(() => new Date()),
	userId: uuid("user_id")
		.references(() => users.id, { onDelete: "cascade" })
		.notNull(),
	expiresAt: timestamp("expires_at").notNull().defaultNow(),
	revokedAt: timestamp("revoked_at"),
});
export type RefreshToken = typeof refreshTokens.$inferSelect;

export const relations = defineRelations(
	{ users, chirps, refreshTokens },
	(r) => ({
		users: {
			chirps: r.one.chirps({
				from: r.users.id,
				to: r.chirps.userId,
			}),
			refreshTokens: r.one.refreshTokens({
				from: r.users.id,
				to: r.refreshTokens.userId,
			}),
		},
	}),
);
