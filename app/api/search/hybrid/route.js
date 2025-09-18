export async function POST(req) {
  const base = process.env.FLY_BASE;
  const body = await req.json();
  const r = await fetch(`${base}/search/hybrid`, { method: "POST", headers: { "content-type":"application/json" }, body: JSON.stringify(body) });
  const text = await r.text();
  try { return new Response(text, { status: r.status, headers: { "content-type":"application/json" } }) } 
  catch { return new Response(text, { status: r.status }) }
}
