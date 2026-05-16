import type { Config } from "drizzle-kit";
import * as dotenv from "dotenv";

dotenv.config();

function cleanEnv(v: string | undefined): string | undefined {
  return v?.replace(/\r/g, "").trim() || undefined;
}

const url =
  cleanEnv(process.env.TURSO_DATABASE_URL) ||
  cleanEnv(process.env.NEXT_PUBLIC_DATABASE_URL) ||
  cleanEnv(process.env.DATABASE_URL);
const authToken =
  cleanEnv(process.env.TURSO_AUTH_TOKEN) ||
  cleanEnv(process.env.NEXT_PUBLIC_DATABASE_AUTH_TOKEN) ||
  cleanEnv(process.env.DATABASE_AUTH_TOKEN);

if (!url || !authToken) {
  throw new Error(
    "Set TURSO_DATABASE_URL + TURSO_AUTH_TOKEN (or NEXT_PUBLIC_DATABASE_* / DATABASE_*) in .env"
  );
}

export default {
  schema: "./database/schema/*",
  out: "./drizzle",
  dialect: "turso",
  dbCredentials: {
    url: url.replace(/\/+$/, ""),
    authToken,
  },
} satisfies Config;
