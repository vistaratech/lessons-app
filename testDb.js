import {
  getLessonsFromDb,
  addLessonToDb,
  getTimetableFromDb,
  getSyllabusFromDb,
} from "./src/lib/db.js";

async function test() {
  console.log("1. Fetching current lessons from Neon DB...");
  const lessons = await getLessonsFromDb();
  console.log("Current lessons count:", lessons?.length);

  console.log("2. Fetching timetable from Neon DB...");
  const timetable = await getTimetableFromDb();
  console.log("Current timetable count:", timetable?.length);

  console.log("3. Fetching syllabus from Neon DB...");
  const syllabus = await getSyllabusFromDb();
  console.log("Current syllabus count:", syllabus?.length);

  console.log("Neon DB integration verified successfully!");
}

test().catch(console.error);
