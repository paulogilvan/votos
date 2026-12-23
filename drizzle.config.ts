import { existsSync } from "node:fs";
import { defineConfig } from "drizzle-kit";

// drizzle-kit não carrega .env sozinho; variáveis já definidas têm prioridade.
if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL não definida. Copie .env.example para .env.");
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: databaseUrl },
  strict: true,
  verbose: true,
});
