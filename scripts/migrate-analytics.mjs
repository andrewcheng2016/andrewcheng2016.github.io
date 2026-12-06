import { readFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("Set DATABASE_URL before running the analytics migration.");
}

const sql = neon(connectionString);
const migration = await readFile(new URL("../netlify/migrations/001_article_analytics.sql", import.meta.url), "utf8");
const statements = migration
  .split(/(?=^CREATE (?:TABLE|INDEX|OR REPLACE FUNCTION)\b)/m)
  .map((statement) => statement.trim())
  .filter(Boolean)
  .map((statement) => statement.replace(/;\s*$/, ""));

for (const statement of statements) {
  await sql.query(statement);
}

console.log(`Applied ${statements.length} analytics schema statements.`);
