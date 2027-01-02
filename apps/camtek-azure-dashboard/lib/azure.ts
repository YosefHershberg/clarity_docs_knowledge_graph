import "server-only";
import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { FEATURE, TASK, israelDay, readState, type Item, type Overview } from "./model";

/*
 * READ ONLY. This is the live Falcon project. The only two calls this file can make are
 * Azure's query endpoints (wiql and workitemsbatch). Both are POST, but neither changes anything.
 */
const BASE = "https://dev.azure.com/AzCamtek/Falcon/_apis/wit/";
type QueryEndpoint = "wiql" | "workitemsbatch";

export class AzureError extends Error {}

const envFile = () => process.env.AZURE_ENV_FILE || path.join(homedir(), "Downloads", ".env");

async function readToken(): Promise<string> {
  const file = envFile();
  let text: string;
  try {
    text = await readFile(/*turbopackIgnore: true*/ file, "utf8");
  } catch {
    throw new AzureError(`The key file was not found: ${file}`);
  }
  const match = text.replace(/^\uFEFF/, "").match(/^[ \t]*(?:export[ \t]+)?AZURE_DEVOPS_TOKEN[ \t]*=(.*)$/m);
  const token = match?.[1].trim().replace(/^(["'])(.*)\1$/, "$2").replace(/^Bearer\s+/i, "").trim();
  if (!token) throw new AzureError(`AZURE_DEVOPS_TOKEN is missing or empty in ${file}`);
  return token;
}

async function query<T>(token: string, endpoint: QueryEndpoint, body: unknown): Promise<T> {
  const url = `${BASE}${endpoint}?api-version=7.1`;
  for (let attempt = 0; ; attempt++) {
    let res: Response;
    try {
      res = await fetch(url, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(body),
        redirect: "manual", // a redirect means a sign-in page; never forward the key
        cache: "no-store",
        signal: AbortSignal.timeout(60_000),
      });
    } catch {
      if (attempt < 2) { await pause(1000 * (attempt + 1)); continue; }
      throw new AzureError("Could not reach dev.azure.com. Check the internet connection or VPN.");
    }
    if (res.ok && res.status !== 203 && res.headers.get("content-type")?.includes("json")) return res.json();
    if ((res.status === 429 || res.status >= 500) && attempt < 2) {
      await pause(Math.min(Number(res.headers.get("retry-after")) || 2 * (attempt + 1), 30) * 1000);
      continue;
    }
    if ([203, 302, 401, 403].includes(res.status)) {
      throw new AzureError(`Azure rejected the key (HTTP ${res.status}). It may have expired or been replaced.`);
    }
    const detail = await res.json().then((j) => String(j?.message ?? ""), () => "");
    throw new AzureError(`Azure answered HTTP ${res.status}. ${detail}`.trim());
  }
}
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function findIds(token: string, where: string): Promise<number[]> {
  const wiql = `SELECT [System.Id] FROM WorkItems WHERE [System.TeamProject] = 'Falcon' AND ${where}`;
  const r = await query<{ workItems: { id: number }[] }>(token, "wiql", { query: wiql });
  return r.workItems.map((w) => w.id);
}

const FIELDS = [
  "System.Id", "System.WorkItemType", "System.Title", "System.State", "System.AreaPath", "System.AssignedTo",
  "System.Parent", "Clarity.StartDate", "Clarity.TargetDate", "Clarity.PercentComplete", "Clarity.ReleaseDate",
  "Clarity.Customer", "Camtek.ClarityVersions", "Microsoft.VSTS.Common.Priority", "Microsoft.VSTS.Common.StateChangeDate",
];

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const num = (v: unknown) => (typeof v === "number" ? v : null);

function toItem(f: Record<string, unknown>): Item {
  const area = str(f["System.AreaPath"]);
  return {
    id: f["System.Id"] as number,
    type: str(f["System.WorkItemType"]),
    title: str(f["System.Title"]),
    ...readState(f["System.State"]),
    area: area.replace(/^Falcon\\/, "") || "Falcon",
    assignee: str((f["System.AssignedTo"] as { displayName?: string } | undefined)?.displayName).replace(/@.*$/, ""), // some display names are e-mail addresses
    parent: num(f["System.Parent"]),
    start: israelDay(f["Clarity.StartDate"]),
    target: israelDay(f["Clarity.TargetDate"]),
    pct: num(f["Clarity.PercentComplete"]),
    priority: num(f["Microsoft.VSTS.Common.Priority"]),
    release: str(f["Clarity.ReleaseDate"]),
    customer: str(f["Clarity.Customer"]),
    version: str(f["Camtek.ClarityVersions"]),
    stateChanged: str(f["Microsoft.VSTS.Common.StateChangeDate"]),
  };
}

/** Runs the jobs a few at a time, to stay gentle on the live system. */
async function pool<T, R>(jobs: T[], run: (job: T) => Promise<R>, size = 6): Promise<R[]> {
  const out: R[] = new Array(jobs.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(size, jobs.length) }, async () => {
    while (next < jobs.length) { const i = next++; out[i] = await run(jobs[i]); }
  }));
  return out;
}
const chunk = <T,>(a: T[], n: number) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));

async function load(): Promise<Overview> {
  const token = await readToken();
  const clarity = `[System.WorkItemType] IN ('${FEATURE}', '${TASK}')`;
  const inWork = `[System.State] IN ('Active', 'In Progress', 'Reopened')`;
  const find = (where: string) => findIds(token, where);

  const [features, live, moved, bugs, backlogF, backlogT, noState] = await pool([
    `[System.WorkItemType] = '${FEATURE}' AND ${inWork}`,
    `${clarity} AND [System.State] IN ('Active', 'In Progress', 'Reopened', 'On Hold', 'Hold', 'Resolved')`,
    `${clarity} AND [Microsoft.VSTS.Common.StateChangeDate] >= @Today - 30`,
    `[System.WorkItemType] IN ('Bug', 'Issue') AND [System.State] NOT IN ('Closed', 'Done', 'Removed', 'Resolved', 'Completed', 'Rejected')`,
    `[System.WorkItemType] = '${FEATURE}' AND [System.State] = 'Backlog'`,
    `[System.WorkItemType] = '${TASK}' AND [System.State] = 'Backlog'`,
    `[System.WorkItemType] = '${TASK}' AND [System.State] = ''`,
  ], find);

  // Every task of a feature in work, finished ones included, so progress can be counted.
  const children = await pool(chunk(features, 200), (ids) =>
    find(`[System.WorkItemType] = '${TASK}' AND [System.Parent] IN (${ids.join(", ")})`));

  const items = new Map<number, Item>();
  const fetchItems = async (ids: number[], into: Map<number, Item>) => {
    const pages = await pool(chunk(ids, 200), (page) =>
      query<{ value: ({ fields: Record<string, unknown> } | null)[] }>(token, "workitemsbatch",
        { ids: page, fields: FIELDS, errorPolicy: "omit" }));
    for (const w of pages.flatMap((p) => p.value)) if (w) into.set(w.fields["System.Id"] as number, toItem(w.fields));
  };
  await fetchItems([...new Set([...live, ...moved, ...bugs, ...children.flat()])], items);

  // Parents that were not loaded themselves (a completed feature, for example) are only used for their name.
  const parents = new Set<number>();
  for (const i of items.values()) if (i.parent && !items.has(i.parent)) parents.add(i.parent);
  const parentItems = new Map<number, Item>();
  await fetchItems([...parents], parentItems);

  const loadedAt = new Date().toISOString();
  return {
    loadedAt, today: israelDay(loadedAt), items: [...items.values()],
    parentTitles: Object.fromEntries([...parentItems.values()].map((p) => [p.id, p.title])),
    backlog: { features: backlogF.length, tasks: backlogT.length }, tasksWithoutState: noState.length,
  };
}

const MAX_AGE = 5 * 60_000;
const store = globalThis as typeof globalThis & { camtek?: { data?: Overview; pending?: Promise<Overview> } };
const cache = (store.camtek ??= {});

export async function getOverview(force: boolean): Promise<Overview> {
  if (!force && cache.data && Date.now() - Date.parse(cache.data.loadedAt) < MAX_AGE) return cache.data;
  cache.pending ??= load().then((d) => (cache.data = d)).finally(() => { cache.pending = undefined; });
  return cache.pending;
}
