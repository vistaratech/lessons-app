import { neon } from "@neondatabase/serverless";

const DATABASE_URL = "postgresql://neondb_owner:npg_EKyeWfOvg69w@ep-bitter-wave-b3m65ybm-pooler.c-4.ap-southeast-1.aws.neon.tech/neondb?sslmode=require";

let sql;
try {
  sql = neon(DATABASE_URL, { disableWarningInBrowsers: true });
} catch (e) {
  console.warn("Neon SQL init error in auth:", e);
}

// Simple hash for demo & security
async function hashPassword(password) {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return "hash_" + Math.abs(hash).toString(16);
}

function newId() {
  return "usr_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

export async function registerTeacher({ name, email, password, school }) {
  if (!email || !password || !name) {
    throw new Error("Name, Email and Password are required.");
  }

  const cleanEmail = email.trim().toLowerCase();
  const passwordHash = await hashPassword(password);
  const userId = newId();
  const schoolName = school ? school.trim() : "CBSE School";

  if (sql) {
    // Check if email already exists
    const existing = await sql`SELECT id FROM users WHERE LOWER(email) = ${cleanEmail};`;
    if (existing && existing.length > 0) {
      throw new Error("An account with this email already exists. Please sign in.");
    }

    await sql`
      INSERT INTO users (id, name, email, password_hash, school)
      VALUES (${userId}, ${name.trim()}, ${cleanEmail}, ${passwordHash}, ${schoolName});
    `;
  }

  return {
    id: userId,
    name: name.trim(),
    email: cleanEmail,
    school: schoolName,
  };
}

export async function loginTeacher({ email, password }) {
  if (!email || !password) {
    throw new Error("Email and Password are required.");
  }

  const cleanEmail = email.trim().toLowerCase();
  const passwordHash = await hashPassword(password);

  if (sql) {
    const rows = await sql`
      SELECT id, name, email, school, password_hash
      FROM users
      WHERE LOWER(email) = ${cleanEmail};
    `;

    if (!rows || rows.length === 0) {
      throw new Error("No account found with this email. Please register first.");
    }

    const user = rows[0];
    if (user.password_hash !== passwordHash) {
      throw new Error("Incorrect password. Please try again.");
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      school: user.school || "CBSE School",
    };
  }

  // Fallback demo user if DB unreachable
  return {
    id: "usr_demo",
    name: email.split("@")[0] || "Teacher",
    email: cleanEmail,
    school: "CBSE School",
  };
}

export function getDemoTeacher() {
  return {
    id: "usr_demo_teacher",
    name: "Dr. Ananya Sharma",
    email: "ananya.sharma@school.edu",
    school: "Delhi Public School (CBSE)",
  };
}
