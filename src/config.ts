import type { MigrationConfig } from "drizzle-orm/migrator";

process.loadEnvFile();

type DBConfig = {
	url: string;
	migrationConfig: MigrationConfig;
};

const migrationConfig: MigrationConfig = {
	migrationsFolder: "./src/db/out",
};

type APIConfig = {
	fileserverHits: number;
	db: DBConfig;
	platform: string;
	authToken: string;
	polkaKey: string;
};

export const config: APIConfig = {
	fileserverHits: 0,
	platform: envOrThrow("PLATFORM"),
	db: { url: envOrThrow("DB_URL"), migrationConfig },
	authToken: envOrThrow("AUTH_TOKEN"),
	polkaKey: envOrThrow("POLKA_KEY"),
};

function envOrThrow(key: string) {
	const raw = process.env[key];
	if (!raw) {
		throw new Error(`Missing env variable ${key}`);
	}
	return raw;
}
