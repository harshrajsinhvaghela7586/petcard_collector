export const fmtDate = (iso: string | null | undefined, withDay = false) =>
  iso ? new Date(iso).toLocaleDateString("en-IN", { ...(withDay ? { weekday: "short" } : {}), day: "numeric", month: "short", year: "numeric" }) : "-";
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const speciesIcon = (s: string) => (s === "dog" ? "🐶" : s === "cat" ? "🐱" : "🐰");
