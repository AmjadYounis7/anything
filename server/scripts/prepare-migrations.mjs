// Runs before every migrate command.
//
// The first migration used to be called "template". node-pg-migrate needs a
// number at the start of every file name once there is more than one file,
// so it is now "0001_initial-schema". Databases created before the rename
// still remember the old name; this updates it so the tables are not created
// a second time.
import "dotenv/config";
import pg from "pg";

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  const { rows } = await client.query(
    "SELECT to_regclass('pgmigrations') IS NOT NULL AS exists",
  );
  if (rows[0].exists) {
    await client.query(
      "UPDATE pgmigrations SET name = '0001_initial-schema' WHERE name = 'template'",
    );
  }
} finally {
  await client.end();
}
