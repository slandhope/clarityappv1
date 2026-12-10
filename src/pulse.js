export const HABITS = [
  { id: "water", label: "Drink a full glass of water", tip: "Stay hydrated and help your body relax", points: 2, emoji: "💧" },
  { id: "nap", label: "Take a power nap", tip: "Recharge with a short snooze, but set an alarm to avoid oversleeping", points: 4, emoji: "😴" },
  { id: "sun", label: "morning sunlight exposure", tip: "Boost your mood and energy by spending 10 minutes outside in natural sunlight as soon as you wake up", points: 10, emoji: "☀️" },
  { id: "meditate", label: "10 min evening meditation", tip: "improve sleep quality by practicing meditation before bed", points: 15, emoji: "🙏" },
  { id: "walk", label: "Take a short walk", tip: "", points: 8, emoji: "🚶" },
  { id: "read", label: "read before bed", tip: "", points: 8, emoji: "📖" },
  { id: "fruit", label: "eat a serving of fruits", tip: "", points: 10, emoji: "🍓" },
  { id: "reflect", label: "write down daily reflection", tip: "", points: 10, emoji: "✍️" },
  { id: "stretch", label: "stretch for 5 minutes", tip: "", points: 8, emoji: "🧘" },
  { id: "air", label: "step outside for fresh air", tip: "", points: 10, emoji: "🌿" },
  { id: "tidy", label: "tidy your space for 5 minutes", tip: "", points: 10, emoji: "✨" },
];

const FIRST_DAY_DONE = ["walk", "read", "fruit", "reflect", "stretch", "air", "tidy"];

export function dayKey(offset = 0, now = new Date()) {
  const date = new Date(now);
  date.setDate(date.getDate() - offset);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function emptyPulse(now = new Date()) {
  return {
    habits: HABITS.map((habit) => ({ ...habit })),
    byDay: { [dayKey(0, now)]: [...FIRST_DAY_DONE] },
  };
}

export function normalizePulse(raw, now = new Date()) {
  if (!raw || typeof raw !== "object") return emptyPulse(now);
  const source = Array.isArray(raw.habits) && raw.habits.length ? raw.habits : HABITS;
  const habits = source.map(({ done, ...habit }) => habit);
  let byDay = raw.byDay && typeof raw.byDay === "object" ? { ...raw.byDay } : null;
  if (!byDay) {
    const doneIds = (raw.habits || []).filter((habit) => habit && habit.done).map((habit) => habit.id);
    byDay = { [dayKey(0, now)]: doneIds.length ? doneIds : [...FIRST_DAY_DONE] };
  }
  for (const key of Object.keys(byDay)) {
    byDay[key] = Array.isArray(byDay[key]) ? byDay[key] : [];
  }
  return { habits, byDay };
}

export function doneIds(pulse, offset = 0, now = new Date()) {
  return pulse.byDay[dayKey(offset, now)] || [];
}

export function pointsFor(pulse, offset = 0, now = new Date()) {
  const ids = new Set(doneIds(pulse, offset, now));
  return pulse.habits.filter((habit) => ids.has(habit.id)).reduce((sum, habit) => sum + (habit.points || 0), 0);
}

export function habitsOn(pulse, done, offset = 0, now = new Date()) {
  const ids = new Set(doneIds(pulse, offset, now));
  return pulse.habits.filter((habit) => ids.has(habit.id) === done);
}

export function weekScores(pulse, now = new Date()) {
  return Array.from({ length: 7 }, (_, index) => pointsFor(pulse, 6 - index, now));
}

export function weekAverage(pulse, now = new Date()) {
  const scores = weekScores(pulse, now);
  return Math.round(scores.reduce((sum, value) => sum + value, 0) / scores.length);
}

export function weekLabels(now = new Date()) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now);
    date.setDate(date.getDate() - (6 - index));
    return date.toLocaleDateString("en-US", { weekday: "short" }).slice(0, 3).toUpperCase();
  });
}

export function completionCount(pulse, fromOffset, toOffset, now = new Date()) {
  let total = 0;
  for (let offset = fromOffset; offset <= toOffset; offset += 1) total += doneIds(pulse, offset, now).length;
  return total;
}

export function streakOf(pulse, now = new Date()) {
  const start = doneIds(pulse, 0, now).length ? 0 : 1;
  let streak = 0;
  for (let offset = start; offset < 366; offset += 1) {
    if (!doneIds(pulse, offset, now).length) break;
    streak += 1;
  }
  return streak;
}

export function toggleHabit(pulse, id, now = new Date()) {
  const key = dayKey(0, now);
  const current = new Set(pulse.byDay[key] || []);
  if (current.has(id)) current.delete(id);
  else current.add(id);
  return { ...pulse, habits: pulse.habits, byDay: { ...pulse.byDay, [key]: [...current] } };
}
