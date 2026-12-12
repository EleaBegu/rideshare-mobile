import "server-only";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

let cachedSql: NeonQueryFunction<false, false> | undefined;

export function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Databaza nuk \u00ebsht\u00eb konfiguruar.");
  if (!cachedSql) {
    cachedSql = neon(url);
  }
  return cachedSql;
}
