import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { normalizePulse, toggleHabit as toggleInPulse } from "./pulse";

const KEY = "clarity-pulse-habits";
let cache = null;
let loading = null;
const listeners = new Set();

function emit() {
  for (const listener of listeners) listener(cache);
}

function hydrate() {
  if (cache) return Promise.resolve(cache);
  if (!loading) {
    loading = AsyncStorage.getItem(KEY)
      .then((raw) => {
        let parsed = null;
        if (raw) {
          try {
            parsed = JSON.parse(raw);
          } catch {
            parsed = null;
          }
        }
        cache = normalizePulse(parsed);
        return AsyncStorage.setItem(KEY, JSON.stringify(cache));
      })
      .then(() => {
        emit();
        return cache;
      });
  }
  return loading;
}

export function usePulse() {
  const [data, setData] = useState(cache);
  useEffect(() => {
    listeners.add(setData);
    hydrate();
    return () => listeners.delete(setData);
  }, []);
  return data;
}

export async function toggleHabit(id) {
  const current = cache || (await hydrate());
  cache = toggleInPulse(current, id);
  emit();
  await AsyncStorage.setItem(KEY, JSON.stringify(cache));
}
