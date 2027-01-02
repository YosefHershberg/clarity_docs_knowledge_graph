import { useMemo, useState } from "react";
import { AZURE_ITEM_URL, FEATURE, TASK, TYPE_LABEL, addDays, isOpen, isOverdue, israelDay, type Item } from "@/lib/model";
import { fullDay } from "./format";

export interface Filter { text: string; type: string; state: string; who: string; due: "" | "overdue" | "soon"; open: boolean; moved: boolean }
export const NO_FILTER: Filter = { text: "", type: "", state: "", who: "", due: "", open: false, moved: false };
const NOBODY = "\u0000";
const PAGE = 100;
type Column = "title" | "state" | "assignee" | "target" | "stateChanged";
const COLUMNS: [Column, string][] = [["title", "Item"], ["state", "Status"], ["assignee", "Assigned to"], ["target", "Target date"], ["stateChanged", "Status since"]];

export default function Items({ items, titles, today, filter: f, setFilter }:
  { items: Item[]; titles: Record<number, string>; today: string; filter: Filter; setFilter: (f: Filter) => void }) {
  const [sort, setSort] = useState<{ by: Column; down: boolean }>({ by: "target", down: false });
  const [limit, setLimit] = useState(PAGE);
  const set = (p: Partial<Filter>) => { setLimit(PAGE); setFilter({ ...f, ...p }); };

  const people = useMemo(() => [...new Set(items.map((i) => i.assignee).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [items]);
  const states = useMemo(() => [...new Set(items.map((i) => i.state))].sort(), [items]);
  const rows = useMemo(() => {
    const q = f.text.trim().toLowerCase(), soon = addDays(today, 14), since = addDays(today, -6);
    return items.filter((i) =>
      (!f.type || (f.type === "bugs" ? i.type === "Bug" || i.type === "Issue" : i.type === f.type)) &&
      (!f.state || i.state === f.state) &&
      (!f.who || i.assignee === (f.who === NOBODY ? "" : f.who)) &&
      (!f.open || isOpen(i)) &&
      (!f.moved || israelDay(i.stateChanged) >= since) &&
      (!f.due || (f.due === "overdue" ? isOverdue(i, today) : isOpen(i) && i.target >= today && i.target <= soon)) &&
      (!q || `${i.id} ${i.title} ${i.assignee}`.toLowerCase().includes(q)),
    ).sort((a, b) => {
      const x = a[sort.by], y = b[sort.by];
      if (!x || !y) return x ? -1 : y ? 1 : a.id - b.id; // empty values last
      return (sort.down ? -1 : 1) * x.localeCompare(y) || a.id - b.id;
    });
  }, [items, f, sort, today]);

  return (
    <>
      <div className="filters">
        <input type="search" aria-label="Search items" placeholder="Search title, number or person" value={f.text} onChange={(e) => set({ text: e.target.value })} />
        <label>Type<select value={f.type} onChange={(e) => set({ type: e.target.value })}>
          <option value="">All</option><option value={FEATURE}>Features</option><option value={TASK}>Tasks</option><option value="bugs">Bugs and issues</option>
        </select></label>
        <label>Status<select value={f.state} onChange={(e) => set({ state: e.target.value })}>
          <option value="">All</option>{states.map((s) => <option key={s}>{s}</option>)}
        </select></label>
        <label>Assigned to<select value={f.who} onChange={(e) => set({ who: e.target.value })}>
          <option value="">Anyone</option><option value={NOBODY}>No one</option>{people.map((p) => <option key={p}>{p}</option>)}
        </select></label>
        <label>Due<select value={f.due} onChange={(e) => set({ due: e.target.value as Filter["due"] })}>
          <option value="">Any time</option><option value="overdue">Overdue</option><option value="soon">Next 14 days</option>
        </select></label>
        <label className="check"><input type="checkbox" checked={f.open} onChange={(e) => set({ open: e.target.checked })} />Open only</label>
        <label className="check"><input type="checkbox" checked={f.moved} onChange={(e) => set({ moved: e.target.checked })} />Status changed in 7 days</label>
        <button className="plain" onClick={() => { setLimit(PAGE); setFilter(NO_FILTER); }}>Clear filters</button>
        <span className="count">{rows.length.toLocaleString("en-US")} items</span>
      </div>
      <div className="scroll">
        <table>
          <thead><tr>
            <th>Type</th>
            {COLUMNS.map(([k, label]) => (
              <th key={k} aria-sort={sort.by === k ? (sort.down ? "descending" : "ascending") : undefined}>
                <button onClick={() => setSort({ by: k, down: sort.by === k ? !sort.down : k === "stateChanged" })}>
                  {label}{sort.by === k ? (sort.down ? " ↓" : " ↑") : ""}</button>
              </th>
            ))}
            <th>Area</th>
          </tr></thead>
          <tbody>
            {rows.slice(0, limit).map((i) => {
              const parent = i.parent ? titles[i.parent] : undefined;
              return (
                <tr key={i.id}>
                  <td>{TYPE_LABEL[i.type] ?? i.type}</td>
                  <td className="title">
                    <a href={AZURE_ITEM_URL + i.id} target="_blank" rel="noreferrer" dir="auto">{i.title}</a> <small>{i.id}</small>
                    {parent && <div className="parent"><bdi>{parent}</bdi></div>}
                  </td>
                  <td>{i.state}</td><td dir="auto">{i.assignee || "–"}</td>
                  <td className={isOverdue(i, today) ? "is-late" : ""}>{fullDay(i.target)}</td>
                  <td>{fullDay(israelDay(i.stateChanged))}</td><td>{i.area}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!rows.length && <p className="empty">No items match these filters.</p>}
      </div>
      {rows.length > limit && <button className="plain more" onClick={() => setLimit(limit + PAGE)}>Show {Math.min(PAGE, rows.length - limit)} more</button>}
    </>
  );
}
