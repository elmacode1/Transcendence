// Spike S2: can Prisma 7 + PostgreSQL store and search French and Arabic text?
// Everything happens in a transaction that is rolled back: nothing is kept.
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { pool, prisma } from "../src/db/client.ts";

after(async () => {
  await prisma.$disconnect();
  await pool.end();
});

class Rollback extends Error {}

test("search ignores French accents and Arabic vowel marks", async () => {
  const run = prisma.$transaction(async (tx) => {
    await tx.$executeRaw`CREATE EXTENSION IF NOT EXISTS unaccent`;
    await tx.$executeRaw`CREATE TEMP TABLE spike (title text) ON COMMIT DROP`;
    for (const title of ["Éclair au café", "Crème brûlée", "كُسْكُس مغربي", "Pasta"]) {
      await tx.$executeRaw`INSERT INTO spike VALUES (${title})`;
    }
    // \u064B-\u0652 are the Arabic vowel marks, which unaccent does not remove.
    const search = async (query: string) => {
      const rows = await tx.$queryRaw<{ title: string }[]>`
        SELECT title FROM spike
        WHERE regexp_replace(unaccent(title), '[\u064B-\u0652]', '', 'g')
          ILIKE '%' || regexp_replace(unaccent(${query}), '[\u064B-\u0652]', '', 'g') || '%'`;
      return rows.map((row) => row.title);
    };
    assert.deepEqual(await search("eclair"), ["Éclair au café"]);
    assert.deepEqual(await search("CREME BRULEE"), ["Crème brûlée"]);
    assert.deepEqual(await search("كسكس"), ["كُسْكُس مغربي"]);
    assert.deepEqual(await search("sushi"), []);
    throw new Rollback();
  });
  await assert.rejects(run, Rollback);
});
