import { drizzle } from "drizzle-orm/libsql";
import { createClient } from "@libsql/client";
import * as posts from "./schema/posts";
import * as users from "./schema/users";
import * as likes from "./schema/likes";

const schema = { ...posts, ...users, ...likes };

/** CRLF .env files can leave `\r` on values and break URLs. */
function cleanEnv(v: string | undefined): string | undefined {
  return v?.replace(/\r/g, "").trim() || undefined;
}

function libsqlConnectionUrl(): string {
  // TURSO_* first — rarely set in the shell; avoids DATABASE_URL / NEXT_PUBLIC noise.
  const raw =
    cleanEnv(process.env.TURSO_DATABASE_URL) ||
    cleanEnv(process.env.NEXT_PUBLIC_DATABASE_URL) ||
    cleanEnv(process.env.DATABASE_URL);
  if (!raw) {
    throw new Error(
      "Set TURSO_DATABASE_URL, NEXT_PUBLIC_DATABASE_URL, or DATABASE_URL (libsql://….turso.io)"
    );
  }
  let url = raw.replace(/\/+$/, "");
  if (url.startsWith("https://") && url.includes("turso.io")) {
    url = `libsql://${url.slice("https://".length)}`;
  }
  return url;
}

function resolveAuthToken(): string {
  const t =
    cleanEnv(process.env.TURSO_AUTH_TOKEN) ||
    cleanEnv(process.env.NEXT_PUBLIC_DATABASE_AUTH_TOKEN) ||
    cleanEnv(process.env.DATABASE_AUTH_TOKEN);
  if (!t) {
    throw new Error(
      "Set TURSO_AUTH_TOKEN, NEXT_PUBLIC_DATABASE_AUTH_TOKEN, or DATABASE_AUTH_TOKEN"
    );
  }
  return t;
}

if (process.env.NODE_ENV === "development") {
  const host = libsqlConnectionUrl().replace(/^libsql:\/\//, "").split("/")[0];
  console.log("[db] LibSQL host:", host);
}

const client = createClient({
  url: libsqlConnectionUrl(),
  authToken: resolveAuthToken(),
});

export const db = drizzle(client, { schema });
