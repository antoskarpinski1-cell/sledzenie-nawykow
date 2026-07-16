// Grammar-safe templates that read naturally for any habit name (not just
// activity-style names) — avoids broken Polish like "Ćwicz Pij wodę przez 7 dni".
const TEMPLATES: ((name: string, days: number) => string)[] = [
  (name, days) => `${days} dni z rzędu: ${name}`,
  (name, days) => `Zbuduj serię „${name}" — ${days} dni`,
  (name, days) => `Utrzymaj „${name}" przez ${days} dni`,
];

function seedFromString(value: string) {
  let hash = 0;
  for (const char of value) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return hash;
}

/** Stable per-habit phrasing (same on every render for a given habit, varies across habits). */
export function pickPhrasing(habitId: string, name: string, days: number) {
  const template = TEMPLATES[seedFromString(habitId) % TEMPLATES.length];
  return template(name, days);
}
