import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { storage } from "../lib/storage";
import {
  getLessonsFromDb,
  addLessonToDb,
  deleteLessonFromDb,
  getTimetableFromDb,
  addSlotToDb,
  deleteSlotFromDb,
  getSyllabusFromDb,
  addPlanToDb,
  deletePlanFromDb,
} from "../lib/db";

const DataContext = createContext();

const LESSONS_KEY = "lesson_register_entries_v2";
const TIMETABLE_KEY = "lesson_register_timetable_v2";
const SYLLABUS_KEY = "lesson_register_syllabus_v2";
const OVERDUE_DAYS = 7;

function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function computeOverdue(lessons) {
  const map = {};
  lessons.forEach((l) => {
    const key = l.cls + "||" + l.subject;
    if (!map[key] || l.date > map[key]) map[key] = l.date;
  });
  const today = todayStr();
  const overdue = [];
  Object.entries(map).forEach(([key, lastDate]) => {
    const [cls, subject] = key.split("||");
    const diffDays = Math.round((new Date(today) - new Date(lastDate)) / 86400000);
    if (diffDays > OVERDUE_DAYS) overdue.push({ cls, subject, lastDate, diffDays });
  });
  return overdue.sort((a, b) => b.diffDays - a.diffDays);
}

export function DataProvider({ children }) {
  const [lessons, setLessons] = useState([]);
  const [timetable, setTimetable] = useState([]);
  const [syllabus, setSyllabus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState("");

  // Load from local storage cache first, then sync with Neon PostgreSQL
  useEffect(() => {
    (async () => {
      async function loadKey(key) {
        try {
          const r = await storage.get(key);
          return r && r.value ? JSON.parse(r.value) : [];
        } catch (e) {
          return [];
        }
      }

      const [l, t, s] = await Promise.all([
        loadKey(LESSONS_KEY),
        loadKey(TIMETABLE_KEY),
        loadKey(SYLLABUS_KEY),
      ]);
      setLessons(l);
      setTimetable(t);
      setSyllabus(s);
      setLoading(false);

      // Sync with Neon PostgreSQL in cloud
      try {
        const [dbL, dbT, dbS] = await Promise.all([
          getLessonsFromDb(),
          getTimetableFromDb(),
          getSyllabusFromDb(),
        ]);

        if (dbL !== null) {
          setLessons(dbL);
          storage.set(LESSONS_KEY, JSON.stringify(dbL));
        }
        if (dbT !== null) {
          setTimetable(dbT);
          storage.set(TIMETABLE_KEY, JSON.stringify(dbT));
        }
        if (dbS !== null) {
          setSyllabus(dbS);
          storage.set(SYLLABUS_KEY, JSON.stringify(dbS));
        }
      } catch (err) {
        console.warn("Neon DB sync notice:", err);
      }
    })();
  }, []);

  // Lesson CRUD with Neon PostgreSQL sync
  const addLesson = useCallback((form) => {
    const newLesson = { id: newId(), ...form };
    setLessons((prev) => {
      const next = [newLesson, ...prev];
      storage.set(LESSONS_KEY, JSON.stringify(next));
      return next;
    });
    addLessonToDb(newLesson);
  }, []);

  const updateLesson = useCallback((id, form) => {
    const updated = { id, ...form };
    setLessons((prev) => {
      const next = prev.map((l) => (l.id === id ? { ...l, ...form } : l));
      storage.set(LESSONS_KEY, JSON.stringify(next));
      return next;
    });
    addLessonToDb(updated);
  }, []);

  const deleteLesson = useCallback((id) => {
    setLessons((prev) => {
      const next = prev.filter((l) => l.id !== id);
      storage.set(LESSONS_KEY, JSON.stringify(next));
      return next;
    });
    deleteLessonFromDb(id);
  }, []);

  // Timetable CRUD with Neon PostgreSQL sync
  const addSlot = useCallback((form) => {
    const newSlot = { id: newId(), ...form };
    setTimetable((prev) => {
      const next = [...prev, newSlot];
      storage.set(TIMETABLE_KEY, JSON.stringify(next));
      return next;
    });
    addSlotToDb(newSlot);
  }, []);

  const deleteSlot = useCallback((id) => {
    setTimetable((prev) => {
      const next = prev.filter((t) => t.id !== id);
      storage.set(TIMETABLE_KEY, JSON.stringify(next));
      return next;
    });
    deleteSlotFromDb(id);
  }, []);

  // Syllabus CRUD with Neon PostgreSQL sync
  const addPlan = useCallback((form) => {
    const newPlan = { id: newId(), ...form };
    setSyllabus((prev) => {
      const next = [...prev, newPlan];
      storage.set(SYLLABUS_KEY, JSON.stringify(next));
      return next;
    });
    addPlanToDb(newPlan);
  }, []);

  const updatePlan = useCallback((id, form) => {
    const updated = { id, ...form };
    setSyllabus((prev) => {
      const next = prev.map((p) => (p.id === id ? { ...p, ...form } : p));
      storage.set(SYLLABUS_KEY, JSON.stringify(next));
      return next;
    });
    addPlanToDb(updated);
  }, []);

  const deletePlan = useCallback((id) => {
    setSyllabus((prev) => {
      const next = prev.filter((p) => p.id !== id);
      storage.set(SYLLABUS_KEY, JSON.stringify(next));
      return next;
    });
    deletePlanFromDb(id);
  }, []);

  const clearAllData = useCallback(async () => {
    setLessons([]);
    setTimetable([]);
    setSyllabus([]);
    await storage.clear();
  }, []);

  // Derived data
  const classes = useMemo(() => Array.from(new Set(lessons.map((l) => l.cls))).sort(), [lessons]);
  const subjects = useMemo(() => Array.from(new Set(lessons.map((l) => l.subject))).sort(), [lessons]);
  const overdue = useMemo(() => computeOverdue(lessons), [lessons]);

  const value = useMemo(
    () => ({
      lessons,
      timetable,
      syllabus,
      loading,
      statusMsg,
      classes,
      subjects,
      overdue,
      addLesson,
      updateLesson,
      deleteLesson,
      addSlot,
      deleteSlot,
      addPlan,
      updatePlan,
      deletePlan,
      clearAllData,
      setStatusMsg,
    }),
    [
      lessons,
      timetable,
      syllabus,
      loading,
      statusMsg,
      classes,
      subjects,
      overdue,
      addLesson,
      updateLesson,
      deleteLesson,
      addSlot,
      deleteSlot,
      addPlan,
      updatePlan,
      deletePlan,
      clearAllData,
    ]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  return useContext(DataContext);
}

export { todayStr, newId };
