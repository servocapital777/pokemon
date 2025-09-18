"use client";
import { useState } from "react";

async function postJson(url, body) {
  const r = await fetch(url, { method:"POST", headers:{ "content-type":"application/json" }, body: JSON.stringify(body) });
  const j = await r.json();
  return j;
}

export default function Page() {
  const [counts, setCounts] = useState(null);
  const [q, setQ] = useState("charizard base set");
  const [img, setImg] = useState("https://images.pokemontcg.io/base1/4_hires.png");
  const [wT, setWT] = useState(0.5);
  const [wI, setWI] = useState(0.5);
  const [out, setOut] = useState(null);
  const [busy, setBusy] = useState(false);
  const base = process.env.NEXT_PUBLIC_FLY_BASE || process.env.FLY_BASE;

  async function refreshCounts() {
    try {
      const r = await fetch(`${base}/cards/count`, { cache: "no-store" });
      const j = await r.json();
      setCounts(j);
    } catch (e) {
      setCounts({ ok:false, error: e.message });
    }
  }

  async function doText() {
    setBusy(true); setOut(null);
    try { setOut(await postJson("/api/search/text", { query: q, k: 8 })); } finally { setBusy(false); }
  }
  async function doImage() {
    setBusy(true); setOut(null);
    try { setOut(await postJson("/api/search/image", { image_url: img, k: 8 })); } finally { setBusy(false); }
  }
  async function doHybrid() {
    setBusy(true); setOut(null);
    try { setOut(await postJson("/api/search/hybrid", { query: q, image_url: img, k: 8, w_text: Number(wT), w_image: Number(wI) })); } finally { setBusy(false); }
  }

  return (
    <main>
      <h1 style={{ fontSize: 22, margin: "0 0 16px" }}>Pokémon Search</h1>

      <section style={{ border: "1px solid #e5e7eb", borderRadius: 10, padding: 12, marginBottom: 16 }}>
        <h2 style={{ fontSize: 18, margin: "0 0 8px" }}>Counts (from Fly)</h2>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={refreshCounts} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #e5e7eb", background: "#111", color: "white" }}>Refresh</button>
          <div style={{ fontSize: 12, color: "#4b5563" }}>{base}</div>
        </div>
        <pre style={{ background: "#f9fafb", padding: 8, borderRadius: 8 }}>{counts ? JSON.stringify(counts, null, 2) : "Click Refresh"}</pre>
      </section>

      <section style={{ border: "1px solid #e5e7eb", borderRadius: 10, padding: 12, marginBottom: 16 }}>
        <h2 style={{ fontSize: 18, margin: "0 0 8px" }}>Search</h2>
        <div>
          <label>Text query</label>
          <input value={q} onChange={e=>setQ(e.target.value)} style={{ width: "100%", padding: 8, border: "1px solid #e5e7eb", borderRadius: 8 }} />
          <div style={{ marginTop: 8 }}>
            <button disabled={busy} onClick={doText} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #e5e7eb", background: "#111", color: "white" }}>Search Text</button>
          </div>
        </div>
        <div style={{ marginTop: 12 }}>
          <label>Image URL</label>
          <input value={img} onChange={e=>setImg(e.target.value)} placeholder="https://...png" style={{ width: "100%", padding: 8, border: "1px solid #e5e7eb", borderRadius: 8 }} />
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <button disabled={busy} onClick={doImage} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #e5e7eb", background: "#111", color: "white" }}>Search Image</button>
            <button disabled={busy} onClick={doHybrid} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #e5e7eb", background: "#111", color: "white" }}>Hybrid (50/50)</button>
            <div style={{ fontSize: 12, color: "#4b5563", display: "flex", alignItems: "center", gap: 6 }}>
              w_text <input type="number" value={wT} min="0" max="1" step="0.1" onChange={e=>setWT(e.target.value)} style={{ width: 64, padding: 6, border: "1px solid #e5e7eb", borderRadius: 8 }} />
              w_image <input type="number" value={wI} min="0" max="1" step="0.1" onChange={e=>setWI(e.target.value)} style={{ width: 64, padding: 6, border: "1px solid #e5e7eb", borderRadius: 8 }} />
            </div>
          </div>
        </div>

        <pre style={{ background: "#f9fafb", padding: 8, borderRadius: 8, marginTop: 12, whiteSpace: "pre-wrap" }}>
          {out ? JSON.stringify(out, null, 2) : "Results will appear here"}
        </pre>
      </section>
    </main>
  );
}
