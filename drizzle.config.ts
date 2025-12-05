import type { Config } from "drizzle-kit";

// import { env } from "./src/env";
const pgUrl = process.env.POSTGRES_URL;

if (!pgUrl) {
  throw new Error("Missing POSTGRES_URL");
}

export default {
  schema: "./lib/schema",
  dialect: "postgresql",
  dbCredentials: {
    url: pgUrl,
  },
  casing: "snake_case",
} satisfies Config;
