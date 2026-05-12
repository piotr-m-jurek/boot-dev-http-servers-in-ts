process.loadEnvFile();
const migrationConfig = {
    migrationsFolder: "./src/db/out",
};
export const config = {
    fileserverHits: 0,
    platform: envOrThrow("PLATFORM"),
    db: { url: envOrThrow("DB_URL"), migrationConfig },
    authToken: envOrThrow("AUTH_TOKEN"),
    polkaKey: envOrThrow("POLKA_KEY"),
};
function envOrThrow(key) {
    const raw = process.env[key];
    if (!raw) {
        throw new Error(`Missing env variable ${key}`);
    }
    return raw;
}
