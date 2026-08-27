import { neon } from "@neondatabase/serverless";

const DATABASE_URL = "postgresql://neondb_owner:npg_EKyeWfOvg69w@ep-bitter-wave-b3m65ybm-pooler.c-4.ap-southeast-1.aws.neon.tech/neondb?sslmode=require";

async function upgradeDbForAuth() {
  console.log("Upgrading Neon PostgreSQL schema for Teacher Authentication & Multi-Tenancy...");
  const sql = neon(DATABASE_URL);

  // 1. Create Users Table
  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      school TEXT DEFAULT 'CBSE School',
      avatar_url TEXT DEFAULT '',
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `;
  console.log("✓ Table 'users' ready.");

  // 2. Ensure user_id column exists on lessons
  try {
    await sql`ALTER TABLE lessons ADD COLUMN IF NOT EXISTS user_id TEXT DEFAULT 'default_teacher';`;
    console.log("✓ Column 'user_id' added to lessons.");
  } catch (e) {
    console.log("Notice on lessons user_id:", e.message);
  }

  // 3. Ensure user_id column exists on timetable
  try {
    await sql`ALTER TABLE timetable ADD COLUMN IF NOT EXISTS user_id TEXT DEFAULT 'default_teacher';`;
    console.log("✓ Column 'user_id' added to timetable.");
  } catch (e) {
    console.log("Notice on timetable user_id:", e.message);
  }

  // 4. Ensure user_id column exists on syllabus
  try {
    await sql`ALTER TABLE syllabus ADD COLUMN IF NOT EXISTS user_id TEXT DEFAULT 'default_teacher';`;
    console.log("✓ Column 'user_id' added to syllabus.");
  } catch (e) {
    console.log("Notice on syllabus user_id:", e.message);
  }

  console.log("Neon PostgreSQL Auth Schema Upgrade Complete!");
}

upgradeDbForAuth().catch((err) => {
  console.error("Auth DB upgrade error:", err);
  process.exit(1);
});
