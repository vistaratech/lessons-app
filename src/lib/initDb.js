import { neon } from "@neondatabase/serverless";

const DATABASE_URL = "postgresql://neondb_owner:npg_EKyeWfOvg69w@ep-bitter-wave-b3m65ybm-pooler.c-4.ap-southeast-1.aws.neon.tech/neondb?sslmode=require";

async function initDb() {
  console.log("Connecting to Neon PostgreSQL...");
  const sql = neon(DATABASE_URL);

  // 1. Create lessons table
  await sql`
    CREATE TABLE IF NOT EXISTS lessons (
      id TEXT PRIMARY KEY,
      date TEXT NOT NULL,
      cls TEXT NOT NULL,
      subject TEXT NOT NULL,
      topic TEXT NOT NULL,
      notes TEXT DEFAULT '',
      hw BOOLEAN DEFAULT false,
      test BOOLEAN DEFAULT false,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `;
  console.log("✓ Table 'lessons' ready.");

  // 2. Create timetable table
  await sql`
    CREATE TABLE IF NOT EXISTS timetable (
      id TEXT PRIMARY KEY,
      day TEXT NOT NULL,
      cls TEXT NOT NULL,
      subject TEXT NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `;
  console.log("✓ Table 'timetable' ready.");

  // 3. Create syllabus table
  await sql`
    CREATE TABLE IF NOT EXISTS syllabus (
      id TEXT PRIMARY KEY,
      cls TEXT NOT NULL,
      subject TEXT NOT NULL,
      total INTEGER NOT NULL DEFAULT 15,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `;
  console.log("✓ Table 'syllabus' ready.");

  const rowCount = await sql`SELECT count(*) as count FROM lessons;`;
  console.log(`Current lessons count in Neon DB: ${rowCount[0].count}`);
  console.log("Database initialized successfully!");
}

initDb().catch((err) => {
  console.error("Database initialization error:", err);
  process.exit(1);
});
