import { AZURE_ITEM_URL, FEATURE, TASK, addDays, isOpen, isOverdue, israelDay, weekStart, type Item, type Overview as Data } from "@/lib/model";
import { Bars, type Bar } from "./Bars";
import type { Filter } from "./Items";
import { shortDay } from "./format";

const count = <T,>(list: T[], key: (t: T) => string) => {
  const m = new Map<string, number>();
  for (const x of list) m.set(key(x), (m.get(key(x)) ?? 0) + 1);
  return [...m].sort((a, b) => b[1] - a[1]);
};

export default function Overview({ data, items, filtered, show }:
  { data: Data; items: Item[]; filtered: boolean; show: (f: Partial<Filter>) => void }) {
  const { today } = data;
  const soon = addDays(today, 14);
  const features = items.filter((i) => i.type === FEATURE);
  const tasks = items.filter((i) => i.type === TASK);
  const openTasks = tasks.filter(isOpen);
  const late = openTasks.filter((i) => isOverdue(i, today));
  const due = openTasks.filter((i) => i.target >= today && i.target <= soon);
  const bugs = items.filter((i) => (i.type === "Bug" || i.type === "Issue") && isOpen(i));
  const proposed = bugs.filter((i) => i.state === "Proposed").length;
  const since = addDays(today, -6);
  const moved = [...features, ...tasks].filter((i) => israelDay(i.stateChanged) >= since);
  const finished = tasks.filter((i) => i.stage === "done" && israelDay(i.stateChanged) >= since);

  const tiles: [string, number, string, Partial<Filter>][] = [
    ["Features in work", features.filter(isOpen).length, "Active or In Progress", { type: FEATURE, open: true }],
    ["Tasks in work", openTasks.length, "Active, In Progress or Reopened", { type: TASK, open: true }],
    ["Overdue tasks", late.length, "In work, past the target date", { type: TASK, due: "overdue" }],
    ["Due in 14 days", due.length, `Tasks up to ${shortDay(soon)}`, { type: TASK, due: "soon" }],
    ["Open bugs and issues", bugs.length, `${proposed.toLocaleString("en-US")} of them only Proposed`, { type: "bugs", open: true }],
    ["Tasks completed", finished.length, "In the last 7 days", { type: TASK, state: "Completed", moved: true }],
  ];

  const week0 = weekStart(today);
  const weeks: Bar[] = Array.from({ length: 8 }, (_, n) => {
    const from = addDays(week0, n * 7), to = addDays(from, 6);
    const w = openTasks.filter((i) => i.target >= (n ? from : today) && i.target <= to);
    return { label: n ? `${shortDay(from)} – ${shortDay(to)}` : "Rest of this week", value: w.length };
  });
  const states = (list: Item[], type: string, backlog: number): Bar[] => {
    const rows = count(list.filter((i) => ["work", "hold", "resolved"].includes(i.stage)), (i) => i.state)
      .map(([label, value]): Bar => ({ label, value, onClick: () => show({ type, state: label }) }));
    return filtered ? rows : [...rows, { label: "Backlog", value: backlog }];
  };
  const people = count(openTasks.filter((i) => i.assignee), (i) => i.assignee).slice(0, 12).map(([label, value]): Bar => ({
    label, value, late: late.filter((i) => i.assignee === label).length, onClick: () => show({ type: TASK, open: true, who: label }),
  }));
  const unassigned = openTasks.filter((i) => !i.assignee).length;
  const areas = count(openTasks, (i) => i.area).slice(0, 10).map(([label, value]): Bar => ({
    label, value, late: late.filter((i) => i.area === label).length,
  }));
  const latest = [...moved].sort((a, b) => b.stateChanged.localeCompare(a.stateChanged)).slice(0, 12);

  return (
    <>
      <section className="tiles" aria-label="Key numbers">
        {tiles.map(([label, value, note, f]) => (
          <button key={label} className="tile" onClick={() => show(f)}>
            <span>{label}</span><strong>{value.toLocaleString("en-US")}</strong><small>{note}</small>
          </button>
        ))}
      </section>
      <div className="grid">
        <Panel title="Features by status"><Bars rows={states(features, FEATURE, data.backlog.features)} /></Panel>
        <Panel title="Tasks by status"><Bars rows={states(tasks, TASK, data.backlog.tasks)} /></Panel>
        <Panel title="Tasks by person" note={`The 12 people with the most tasks in work. ${unassigned.toLocaleString("en-US")} tasks in work have no one assigned.`}>
          <Bars rows={people} split />
        </Panel>
        <Panel title="Tasks by area" note="Tasks in work, 10 largest areas"><Bars rows={areas} split /></Panel>
        <Panel title="Coming due" note="Tasks in work by the week of their target date"><Bars rows={weeks} /></Panel>
        <Panel title="Latest status changes" note={`${moved.length.toLocaleString("en-US")} features and tasks changed status in the last 7 days`}>
          <ul className="feed">
            {latest.map((i) => (
              <li key={i.id}>
                <a href={AZURE_ITEM_URL + i.id} target="_blank" rel="noreferrer" dir="auto">{i.title}</a>
                <span>{i.type === FEATURE ? "Feature" : "Task"} now {i.state}</span>
                <time>{new Date(i.stateChanged).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</time>
              </li>
            ))}
            {!latest.length && <li>No status changes in the last 7 days.</li>}
          </ul>
        </Panel>
      </div>
      <p className="foot">
        Shows Clarity features and tasks, bugs and issues. Test cases, code reviews and older item types are not included.
        {!filtered && data.tasksWithoutState > 0 && ` ${data.tasksWithoutState.toLocaleString("en-US")} Clarity tasks have no status in Azure and are not counted above.`}
      </p>
    </>
  );
}

function Panel({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return <section className="panel"><h2>{title}</h2>{note && <p>{note}</p>}{children}</section>;
}
