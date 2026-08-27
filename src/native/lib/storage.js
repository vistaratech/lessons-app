import AsyncStorage from "@react-native-async-storage/async-storage";

const PREFIX = "lesson_register_native:";

export const storage = {
  async get(key) {
    try {
      const raw = await AsyncStorage.getItem(PREFIX + key);
      if (raw === null) return { key, value: null };
      return { key, value: raw };
    } catch (e) {
      console.error("AsyncStorage get error:", e);
      return { key, value: null };
    }
  },

  async set(key, value) {
    try {
      await AsyncStorage.setItem(PREFIX + key, value);
      return { key, value };
    } catch (e) {
      console.error("AsyncStorage set error:", e);
      return null;
    }
  },

  async clear() {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const appKeys = keys.filter(k => k.startsWith(PREFIX));
      await AsyncStorage.multiRemove(appKeys);
    } catch (e) {
      console.error("AsyncStorage clear error:", e);
    }
  }
};
