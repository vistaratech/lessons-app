// Simple localStorage-backed replacement for the artifact preview's
// window.storage API, so App.jsx needs almost no changes to run as a
// real, standalone site. Data stays on this device/browser only —
// see the README for notes on multi-device sync.

const PREFIX = "lesson_register:";

export const storage = {
  async get(key) {
    const raw = window.localStorage.getItem(PREFIX + key);
    if (raw === null) {
      throw new Error(`No value stored for "${key}"`);
    }
    return { key, value: raw };
  },

  async set(key, value) {
    try {
      window.localStorage.setItem(PREFIX + key, value);
      return { key, value };
    } catch (e) {
      // e.g. storage quota exceeded, or private browsing restrictions
      return null;
    }
  },
};
