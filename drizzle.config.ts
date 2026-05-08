import { defineConfig } from "drizzle-kit";
import { config } from "./src/config";

const dbConfig = defineConfig({
	schema: "src/schema.ts",
	out: "src/db/out/",
	dialect: "postgresql",
	dbCredentials: { url: config.db.url },
});

export default dbConfig;
