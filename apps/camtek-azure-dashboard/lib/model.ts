// Shared by the server and the browser. No secrets here.
export type Stage = "work" | "hold" | "resolved" | "backlog" | "done" | "dropped" | "other";

export interface Item {
  id: number;
  type: string;
  title: string;
  state: string;
  stage: Stage;
  area: string;
  assignee: string;
  parent: number | null;
  start: string; // yyyy-mm-dd in Israel time, or ""
  target: string;
  pct: number | null;
  priority: number | null;
  release: string;
  customer: string;
  version: string;
  stateChanged: string; // ISO
}

export interface Overview {
  loadedAt: string;
  today: string;
  items: Item[];
  parentTitles: Record<number, string>;
  backlog: { features: number; tasks: number };
  tasksWithoutState: number;
}

export const TYPE_LABEL: Record<string, string> = {
  ClarityFeature: "Feature", ClarityTask: "Task", Bug: "Bug", Issue: "Issue",
};
export const FEATURE = "ClarityFeature";
export const TASK = "ClarityTask";

export const AZURE_ITEM_URL = "https://dev.azure.com/AzCamtek/Falcon/_workitems/edit/";

const STATES: Record<string, [string, Stage]> = {
  active: ["Active", "work"], "in progress": ["In Progress", "work"], reopened: ["Reopened", "work"],
  "on hold": ["On Hold", "hold"], hold: ["On Hold", "hold"],
  resolved: ["Resolved", "resolved"], backlog: ["Backlog", "backlog"],
  completed: ["Completed", "done"], closed: ["Closed", "done"], done: ["Done", "done"],
  rejected: ["Rejected", "dropped"], removed: ["Removed", "dropped"],
};

/** Azure's own state categories are unreliable here (Backlog is "Removed"), so go by name. */
export function readState(raw: unknown): { state: string; stage: Stage } {
  const s = typeof raw === "string" ? raw.trim() : "";
  const known = STATES[s.toLowerCase()];
  return known ? { state: known[0], stage: known[1] } : { state: s || "No state", stage: "other" };
}

const dayFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Jerusalem", year: "numeric", month: "2-digit", day: "2-digit",
});
export function israelDay(value: unknown): string {
  if (typeof value !== "string" || !value) return "";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "" : dayFormat.format(d);
}

export function addDays(day: string, n: number): string {
  const d = new Date(day + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Camtek's work week starts on Sunday. */
export function weekStart(day: string): string {
  return addDays(day, -new Date(day + "T12:00:00Z").getUTCDay());
}

/** Bugs and issues have their own states (Investigation, Merge...), so all that is loaded and not finished is open. */
export function isOpen(i: Item): boolean {
  return i.type === FEATURE || i.type === TASK
    ? i.stage === "work"
    : !["resolved", "done", "dropped"].includes(i.stage);
}
export const isOverdue = (i: Item, today: string) => isOpen(i) && !!i.target && i.target < today;
