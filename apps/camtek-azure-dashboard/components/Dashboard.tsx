"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FEATURE, TASK, type Item, type Overview as Data } from "@/lib/model";
import OverviewTab from "./Overview";
import FeaturesTab from "./Features";
import ItemsTab, { NO_FILTER, type Filter } from "./Items";

type Tab = "overview" | "features" | "items";
const TABS: [Tab, string][] = [["overview", "Overview"], ["features", "Features"], ["items", "All items"]];
const EVERY = 5 * 60_000;

export default function Dashboard() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);
  const [tab, setTab] = useState<Tab>("overview");
  const [area, setArea] = useState("");
  const [filter, setFilter] = useState<Filter>(NO_FILTER);

  const load = useCallback(async (refresh: boolean) => {
    setBusy(true);
    try {
      const res = await fetch("/api/overview" + (refresh ? "?refresh" : ""));
      const body = await res.json();
      if (!res.ok) throw new Error(body.error);
      setData(body); setError("");
    } catch (e) {
      setError(e instanceof TypeError ? "The app's server is not running. Start it again and refresh." : (e as Error).message);
    } finally { setBusy(false); }
  }, []);

  useEffect(() => {
    void load(false);
    const t = setInterval(() => { if (!document.hidden) void load(false); }, EVERY);
    return () => clearInterval(t);
  }, [load]);

  const areas = useMemo(() => [...new Set(data?.items.map((i) => i.area))].sort(), [data]);
  const items = useMemo<Item[]>(() => data?.items.filter((i) => !area || i.area === area) ?? [], [data, area]);
  const titles = useMemo<Record<number, string>>(() => ({ ...data?.parentTitles, ...Object.fromEntries(data?.items.map((i) => [i.id, i.title]) ?? []) }), [data]);
  const show = (f: Partial<Filter>) => { setFilter({ ...NO_FILTER, ...f }); setTab("items"); window.scrollTo(0, 0); };

  return (
    <>
      <header>
        <div className="bar">
          <h1>Camtek Azure <small>Falcon</small></h1>
          <nav aria-label="Views">
            {TABS.map(([k, label]) => (
              <button key={k} aria-current={tab === k ? "page" : undefined} onClick={() => setTab(k)}>{label}</button>
            ))}
          </nav>
          <label className="area">Area
            <select value={area} onChange={(e) => setArea(e.target.value)}>
              <option value="">All areas</option>
              {areas.map((a) => <option key={a}>{a}</option>)}
            </select>
          </label>
          <div className="sync">
            {data && <span>Updated {new Date(data.loadedAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</span>}
            <button className="plain" disabled={busy} onClick={() => load(true)}>{busy ? "Loading…" : "Refresh"}</button>
          </div>
        </div>
      </header>
      <main>
        {error && <p className="error" role="alert"><b>Could not load from Azure.</b> {error}{data && " The numbers below are from the last successful load."}</p>}
        {!data && !error && <p className="empty" role="status">Reading work items from Azure. The first load can take up to a minute.</p>}
        {data && tab === "overview" && <OverviewTab data={data} items={items} filtered={!!area} show={show} />}
        {data && tab === "features" && <FeaturesTab features={items.filter((i) => i.type === FEATURE)}
          tasks={data.items.filter((i) => i.type === TASK)} today={data.today} />}
        {data && tab === "items" && <ItemsTab items={items} titles={titles} today={data.today} filter={filter} setFilter={setFilter} />}
      </main>
    </>
  );
}
