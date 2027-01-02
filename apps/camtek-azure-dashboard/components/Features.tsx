import { useMemo, useState } from "react";
import { AZURE_ITEM_URL, isOpen, isOverdue, type Item } from "@/lib/model";
import { fullDay } from "./format";

type Sort = "late" | "target" | "title";

export default function Features({ features, tasks, today }: { features: Item[]; tasks: Item[]; today: string }) {
  const [text, setText] = useState("");
  const [sort, setSort] = useState<Sort>("late");
  const [open, setOpen] = useState<number | null>(null);

  const rows = useMemo(() => {
    const kids = new Map<number, Item[]>();
    for (const t of tasks) if (t.parent && t.stage !== "dropped") kids.set(t.parent, [...(kids.get(t.parent) ?? []), t]);
    return features.filter(isOpen).map((f) => {
      const k = (kids.get(f.id) ?? []).sort((a, b) => (a.target || "9").localeCompare(b.target || "9"));
      return { f, kids: k, done: k.filter((t) => t.stage === "done" || t.stage === "resolved").length, late: k.filter((t) => isOverdue(t, today)).length };
    });
  }, [features, tasks, today]);

  const q = text.trim().toLowerCase();
  const shown = rows
    .filter(({ f }) => !q || `${f.id} ${f.title} ${f.customer} ${f.version} ${f.assignee}`.toLowerCase().includes(q))
    .sort((a, b) => sort === "late" ? b.late - a.late || a.f.title.localeCompare(b.f.title)
      : sort === "title" ? a.f.title.localeCompare(b.f.title) : (a.f.target || "9").localeCompare(b.f.target || "9"));

  return (
    <>
      <div className="filters">
        <input type="search" aria-label="Search features" placeholder="Search name, number, customer or manager" value={text} onChange={(e) => setText(e.target.value)} />
        <label>Sort by
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="late">Most overdue tasks</option><option value="target">Target date</option><option value="title">Name</option>
          </select>
        </label>
        <span className="count">{shown.length} features in work</span>
      </div>
      <div className="scroll">
        <table>
          <thead><tr><th>Feature</th><th>Status</th><th>Manager</th><th>Customer</th><th>Version</th><th>Target date</th><th>Tasks finished</th><th className="n">Overdue</th></tr></thead>
          {shown.map(({ f, kids, done, late }) => (
            <tbody key={f.id}>
              <tr>
                <td className="title">
                  <button className="twist" aria-expanded={open === f.id} disabled={!kids.length} onClick={() => setOpen(open === f.id ? null : f.id)}
                    aria-label={`Tasks of ${f.title}`}>{open === f.id ? "▾" : "▸"}</button>
                  <a href={AZURE_ITEM_URL + f.id} target="_blank" rel="noreferrer" dir="auto">{f.title}</a> <small>{f.id}</small>
                </td>
                <td>{f.state}</td><td dir="auto">{f.assignee || "–"}</td><td dir="auto">{f.customer || "–"}</td><td>{f.version || "–"}</td>
                <td className={isOverdue(f, today) ? "is-late" : ""}>{fullDay(f.target)}</td>
                <td>{kids.length ? <span className="meter" title={`${done} of ${kids.length} tasks completed or resolved`}>
                  <span><i style={{ width: `${(done / kids.length) * 100}%` }} /></span>{done} of {kids.length}</span> : "No tasks"}</td>
                <td className="n">{late || "–"}</td>
              </tr>
              {open === f.id && kids.map((t) => (
                <tr key={t.id} className="kid">
                  <td className="title"><a href={AZURE_ITEM_URL + t.id} target="_blank" rel="noreferrer" dir="auto">{t.title}</a> <small>{t.id}</small></td>
                  <td>{t.state}</td><td dir="auto">{t.assignee || "Unassigned"}</td><td /><td />
                  <td className={isOverdue(t, today) ? "is-late" : ""}>{fullDay(t.target)}</td>
                  <td>{t.pct ?? 0}%</td><td />
                </tr>
              ))}
            </tbody>
          ))}
        </table>
        {!shown.length && <p className="empty">No features match. Clear the search or choose another area.</p>}
      </div>
    </>
  );
}
