import { AzureError, getOverview } from "@/lib/azure";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  // Only pages opened on this computer may read the data.
  const host = (req.headers.get("host") ?? "").replace(/:\d+$/, "");
  if (host !== "localhost" && host !== "127.0.0.1") return Response.json({ error: "Local use only" }, { status: 403 });
  try {
    const data = await getOverview(new URL(req.url).searchParams.has("refresh"));
    return Response.json(data, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    if (!(e instanceof AzureError)) console.error(e);
    return Response.json({ error: e instanceof AzureError ? e.message : "Unexpected error. See the terminal window." }, { status: 502 });
  }
}
