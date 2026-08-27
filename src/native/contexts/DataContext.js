import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { storage } from "../lib/storage";
import { useAuth } from "./AuthContext";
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
} from "../../lib/db";

const DataContext = createContext();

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
  const { currentUser } = useAuth();
  const userId = currentUser?.id || "default_teacher";

  const LESSONS_KEY = `native_lessons_v3_${userId}`;
  const TIMETABLE_KEY = `native_timetable_v3_${userId}`;
  const SYLLABUS_KEY = `native_syllabus_v3_${userId}`;

  const [lessons, setLessons] = useState([]);
  const [timetable, setTimetable] = useState([]);
  const [syllabus, setSyllabus] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load from local storage cache first, then sync with Neon PostgreSQL for currentUser
  useEffect(() => {
    if (!currentUser) return;
    (async () => {
      setLoading(true);
      async function loadLocal(key) {
        try {
          const r = await storage.get(key);
          return r && r.value ? JSON.parse(r.value) : [];
        } catch (e) {
          return [];
        }
      }

      // 1. Instant local load
      const [localL, localT, localS] = await Promise.all([
        loadLocal(LESSONS_KEY),
        loadLocal(TIMETABLE_KEY),
        loadLocal(SYLLABUS_KEY),
      ]);
      setLessons(localL);
      setTimetable(localT);
      setSyllabus(localS);
      setLoading(false);

      // 2. Fetch from Neon PostgreSQL for current teacher
      try {
        const [dbL, dbT, dbS] = await Promise.all([
          getLessonsFromDb(userId),
          getTimetableFromDb(userId),
          getSyllabusFromDb(userId),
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
  }, [currentUser, userId]);

  // Lesson CRUD with Neon PostgreSQL sync
  const addLesson = useCallback((form) => {
    const newLesson = { id: newId(), ...form };
    setLessons((prev) => {
      const next = [newLesson, ...prev];
      storage.set(LESSONS_KEY, JSON.stringify(next));
      return next;
    });
    addLessonToDb(newLesson, userId);
  }, [userId, LESSONS_KEY]);

  const updateLesson = useCallback((id, form) => {
    const updated = { id, ...form };
    setLessons((prev) => {
      const next = prev.map((l) => (l.id === id ? { ...l, ...form } : l));
      storage.set(LESSONS_KEY, JSON.stringify(next));
      return next;
    });
    addLessonToDb(updated, userId);
  }, [userId, LESSONS_KEY]);

  const deleteLesson = useCallback((id) => {
    setLessons((prev) => {
      const next = prev.filter((l) => l.id !== id);
      storage.set(LESSONS_KEY, JSON.stringify(next));
      return next;
    });
    deleteLessonFromDb(id);
  }, [LESSONS_KEY]);

  // Timetable CRUD with Neon PostgreSQL sync
  const addSlot = useCallback((form) => {
    const newSlot = { id: newId(), ...form };
    setTimetable((prev) => {
      const next = [...prev, newSlot];
      storage.set(TIMETABLE_KEY, JSON.stringify(next));
      return next;
    });
    addSlotToDb(newSlot, userId);
  }, [userId, TIMETABLE_KEY]);

  const deleteSlot = useCallback((id) => {
    setTimetable((prev) => {
      const next = prev.filter((t) => t.id !== id);
      storage.set(TIMETABLE_KEY, JSON.stringify(next));
      return next;
    });
    deleteSlotFromDb(id);
  }, [TIMETABLE_KEY]);

  // Syllabus CRUD with Neon PostgreSQL sync
  const addPlan = useCallback((form) => {
    const newPlan = { id: newId(), ...form };
    setSyllabus((prev) => {
      const next = [...prev, newPlan];
      storage.set(SYLLABUS_KEY, JSON.stringify(next));
      return next;
    });
    addPlanToDb(newPlan, userId);
  }, [userId, SYLLABUS_KEY]);

  const updatePlan = useCallback((id, form) => {
    const updated = { id, ...form };
    setSyllabus((prev) => {
      const next = prev.map((p) => (p.id === id ? { ...p, ...form } : p));
      storage.set(SYLLABUS_KEY, JSON.stringify(next));
      return next;
    });
    addPlanToDb(updated, userId);
  }, [userId, SYLLABUS_KEY]);

  const deletePlan = useCallback((id) => {
    setSyllabus((prev) => {
      const next = prev.filter((p) => p.id !== id);
      storage.set(SYLLABUS_KEY, JSON.stringify(next));
      return next;
    });
    deletePlanFromDb(id);
  }, [SYLLABUS_KEY]);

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
    }),
    [lessons, timetable, syllabus, loading, classes, subjects, overdue, addLesson, updateLesson, deleteLesson, addSlot, deleteSlot, addPlan, updatePlan, deletePlan]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  return useContext(DataContext);
}

export { todayStr, newId };
