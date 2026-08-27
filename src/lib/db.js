import { neon } from "@neondatabase/serverless";

const DATABASE_URL = "postgresql://neondb_owner:npg_EKyeWfOvg69w@ep-bitter-wave-b3m65ybm-pooler.c-4.ap-southeast-1.aws.neon.tech/neondb?sslmode=require";

let sql;
try {
  sql = neon(DATABASE_URL, { disableWarningInBrowsers: true });
} catch (e) {
  console.warn("Neon SQL init error:", e);
}

// =================== LESSONS ===================
export async function getLessonsFromDb(userId = "default_teacher") {
  if (!sql) return null;
  try {
    const rows = await sql`
      SELECT id, date, cls, subject, topic, notes, hw, test
      FROM lessons
      WHERE user_id = ${userId} OR user_id = 'default_teacher'
      ORDER BY date DESC, created_at DESC;
    `;
    return rows.map((r) => ({
      id: r.id,
      date: r.date,
      cls: r.cls,
      subject: r.subject,
      topic: r.topic,
      notes: r.notes || "",
      hw: !!r.hw,
      test: !!r.test,
    }));
  } catch (err) {
    console.error("getLessonsFromDb error:", err);
    return null;
  }
}

export async function addLessonToDb(lesson, userId = "default_teacher") {
  if (!sql) return;
  try {
    await sql`
      INSERT INTO lessons (id, user_id, date, cls, subject, topic, notes, hw, test)
      VALUES (${lesson.id}, ${userId}, ${lesson.date}, ${lesson.cls}, ${lesson.subject}, ${lesson.topic}, ${lesson.notes || ""}, ${!!lesson.hw}, ${!!lesson.test})
      ON CONFLICT (id) DO UPDATE SET
        date = EXCLUDED.date,
        cls = EXCLUDED.cls,
        subject = EXCLUDED.subject,
        topic = EXCLUDED.topic,
        notes = EXCLUDED.notes,
        hw = EXCLUDED.hw,
        test = EXCLUDED.test;
    `;
  } catch (err) {
    console.error("addLessonToDb error:", err);
  }
}

export async function deleteLessonFromDb(id) {
  if (!sql) return;
  try {
    await sql`DELETE FROM lessons WHERE id = ${id};`;
  } catch (err) {
    console.error("deleteLessonFromDb error:", err);
  }
}

// =================== TIMETABLE ===================
export async function getTimetableFromDb(userId = "default_teacher") {
  if (!sql) return null;
  try {
    const rows = await sql`
      SELECT id, day, cls, subject
      FROM timetable
      WHERE user_id = ${userId} OR user_id = 'default_teacher'
      ORDER BY created_at ASC;
    `;
    return rows.map((r) => ({
      id: r.id,
      day: r.day,
      cls: r.cls,
      subject: r.subject,
    }));
  } catch (err) {
    console.error("getTimetableFromDb error:", err);
    return null;
  }
}

export async function addSlotToDb(slot, userId = "default_teacher") {
  if (!sql) return;
  try {
    await sql`
      INSERT INTO timetable (id, user_id, day, cls, subject)
      VALUES (${slot.id}, ${userId}, ${slot.day}, ${slot.cls}, ${slot.subject})
      ON CONFLICT (id) DO NOTHING;
    `;
  } catch (err) {
    console.error("addSlotToDb error:", err);
  }
}

export async function deleteSlotFromDb(id) {
  if (!sql) return;
  try {
    await sql`DELETE FROM timetable WHERE id = ${id};`;
  } catch (err) {
    console.error("deleteSlotFromDb error:", err);
  }
}

// =================== SYLLABUS ===================
export async function getSyllabusFromDb(userId = "default_teacher") {
  if (!sql) return null;
  try {
    const rows = await sql`
      SELECT id, cls, subject, total
      FROM syllabus
      WHERE user_id = ${userId} OR user_id = 'default_teacher'
      ORDER BY created_at ASC;
    `;
    return rows.map((r) => ({
      id: r.id,
      cls: r.cls,
      subject: r.subject,
      total: Number(r.total) || 15,
    }));
  } catch (err) {
    console.error("getSyllabusFromDb error:", err);
    return null;
  }
}

export async function addPlanToDb(plan, userId = "default_teacher") {
  if (!sql) return;
  try {
    await sql`
      INSERT INTO syllabus (id, user_id, cls, subject, total)
      VALUES (${plan.id}, ${userId}, ${plan.cls}, ${plan.subject}, ${plan.total})
      ON CONFLICT (id) DO UPDATE SET
        cls = EXCLUDED.cls,
        subject = EXCLUDED.subject,
        total = EXCLUDED.total;
    `;
  } catch (err) {
    console.error("addPlanToDb error:", err);
  }
}

export async function deletePlanFromDb(id) {
  if (!sql) return;
  try {
    await sql`DELETE FROM syllabus WHERE id = ${id};`;
  } catch (err) {
    console.error("deletePlanFromDb error:", err);
  }
}
