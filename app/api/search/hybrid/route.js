
export async function POST(req) {
  try {
    const body = await req.json();
    const base = process.env.FLY_BASE;
    if (!base) return new Response(JSON.stringify({ ok:false, error: "FLY_BASE env is not set" }), { status: 500, headers: { "content-type":"application/json" }});

    const r = await fetch(`${base}/search/hybrid`, {
      method: "POST",
      headers: { "content-type":"application/json" },
      body: JSON.stringify(body),
      cache: "no-store"
    });

    const txt = await r.text(); // pass-through raw body
    return new Response(txt, {
      status: r.status,
      headers: { "content-type": r.headers.get("content-type") || "application/json" }
    });
  } catch (e) {
    return new Response(JSON.stringify({ ok:false, error: e.message }), { status: 500, headers: { "content-type":"application/json" }});
  }
}
