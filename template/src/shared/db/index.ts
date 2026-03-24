import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as profiles from "./profiles.schema";
import * as todos from "./todos.schema";

const schema = { ...profiles, ...todos };

const client = postgres(process.env.DATABASE_URL ?? "");

export const db = drizzle(client, { schema });
