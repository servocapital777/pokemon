import React from "react";

const FALLBACK_BACKEND =
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "https://pokemon-model-svc-samuc.fly.dev";

function deriveImageUrl(api_id) {
  if (!api_id || typeof api_id !== "string") return null;
  const dash = api_id.indexOf("-");
  if (dash < 0) return null;
  const setId = api_id.slice(0, dash);
  const num = api_id.slice(dash + 1);
  return `https://images.pokemontcg.io/${setId}/${num}_hires.png`;
}

function useStickyBackend() {
  const [backend, setBackend] = React.useState("");
  React.useEffect(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem("backendUrl") || "" : "";
    const initial = saved || FALLBACK_BACKEND || "";
    setBackend(initial);
    if (typeof window !== "undefined" && initial) localStorage.setItem("backendUrl", initial);
  }, []);
  const update = (v) => {
    setBackend(v);
    if (typeof window !== "undefined") localStorage.setItem("backendUrl", v);
  };
  return [backend, update];
}

export default function Home() {
  const [backend, setBackend] = useStickyBackend();

  // Refs for inputs (uncontrolled to avoid focus jitter)
  const backendRef = React.useRef(null);
  const textRef = React.useRef(null);
  const imgRef = React.useRef(null);
  const hybridTextRef = React.useRef(null);
  const hybridImgRef = React.useRef(null);

  // Meta
  const [health, setHealth] = React.useState(null);
  const [counts, setCounts] = React.useState(null);

  // Options
  const [k, setK] = React.useState(8);
  const [wText, setWText] = React.useState(0.5);
  const [wImage, setWImage] = React.useState(0.5);

  // Results
  const [textResults, setTextResults] = React.useState([]);
  const [textLoading, setTextLoading] = React.useState(false);
  const [textErr, setTextErr] = React.useState("");

  const [imgResults, setImgResults] = React.useState([]);
  const [imgLoading, setImgLoading] = React.useState(false);
  const [imgErr, setImgErr] = React.useState("");

  const [hyResults, setHyResults] = React.useState([]);
  const [hyLoading, setHyLoading] = React.useState(false);
  const [hyErr, setHyErr] = React.useState("");

  async function fetchJSON(url, be) {
    const r = await fetch(url, { headers: { "x-backend": be || backend || "" } });
    if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
    return await r.json();
  }

  async function refreshMeta(be) {
    const b = be || backend;
    if (!b) return;
    try {
      const meta = await fetchJSON(`/api/proxy-meta`, b);
      setHealth(meta.health);
      setCounts(meta.counts);
    } catch (e) {
      console.error(e);
      setHealth({ ok: false, error: String(e) });
      setCounts(null);
    }
  }

  React.useEffect(() => {
    if (backendRef.current && backendRef.current.value !== backend) {
      backendRef.current.value = backend;
    }
    if (backend) refreshMeta(backend);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backend]);

  // ——— actions ———
  async function doTextSearch() {
    const q = (textRef.current?.value || "").trim();
    if (!backend) { setTextErr("Set the Backend URL first."); return; }
    if (!q) return;
    setTextErr(""); setTextLoading(true);
    try {
      const url = `/api/proxy-search?mode=text&query=${encodeURIComponent(q)}&k=${k}`;
      const j = await fetchJSON(url);
      setTextResults(j.results || []);
      textRef.current?.focus();
    } catch (e2) {
      setTextErr(String(e2)); setTextResults([]); textRef.current?.focus();
    } finally { setTextLoading(false); }
  }

  async function doImageSearch() {
    const imageUrl = (imgRef.current?.value || "").trim();
    if (!backend) { setImgErr("Set the Backend URL first."); return; }
    if (!imageUrl) return;
    setImgErr(""); setImgLoading(true);
    try {
      const url = `/api/proxy-search?mode=image&image_url=${encodeURIComponent(imageUrl)}&k=${k}`;
      const j = await fetchJSON(url);
      setImgResults(j.results || []);
      imgRef.current?.focus();
    } catch (e2) {
      setImgErr(String(e2)); setImgResults([]); imgRef.current?.focus();
    } finally { setImgLoading(false); }
  }

  async function doHybridSearch() {
    const q = (hybridTextRef.current?.value || "").trim();
    const imageUrl = (hybridImgRef.current?.value || "").trim();
    if (!backend) { setHyErr("Set the Backend URL first."); return; }
    if (!imageUrl && !q) { setHyErr("Provide a text hint, an image URL, or both."); return; }
    setHyErr(""); setHyLoading(true);
    try {
      const url = `/api/proxy-search?mode=hybrid&query=${encodeURIComponent(q)}&image_url=${encodeURIComponent(imageUrl)}&k=${k}&w_text=${wText}&w_image=${wImage}`;
      const j = await fetchJSON(url);
      setHyResults(j.results || []);
      hybridTextRef.current?.focus();
    } catch (e2) {
      setHyErr(String(e2)); setHyResults([]); hybridTextRef.current?.focus();
    } finally { setHyLoading(false); }
  }

  // ——— UI helpers ———
  function openImage(r) {
    const u = deriveImageUrl(r.api_id);
    if (u) window.open(u, "_blank", "noopener,noreferrer");
  }
  async function copyId(id) {
    try { await navigator.clipboard.writeText(id); alert("Copied api_id to clipboard."); }
    catch { /* ignore */ }
  }

  // ——— components ———
  function HeaderCard() {
    return (
      <div style={cardStyle}>
        <h2 style={{ margin: 0, fontSize: 20 }}>Pokémon Search Demo</h2>

        <div style={{ marginTop: 12 }}>
          <label style={labelStyle}>Backend URL</label>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              ref={backendRef}
              defaultValue={backend}
              placeholder="https://pokemon-model-svc-XXXX.fly.dev"
              style={inputStyle}
              autoComplete="off"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  const v = backendRef.current?.value?.trim() || "";
                  setBackend(v); refreshMeta(v);
                }
              }}
            />
            <button
              onClick={() => {
                const v = backendRef.current?.value?.trim() || "";
                setBackend(v); refreshMeta(v);
              }}
              style={buttonStyle}
            >
              Use
            </button>
          </div>

          {health && (
            <div style={{ marginTop: 8, fontSize: 13, color: health.ok ? "#0a0" : "#a00" }}>
              {health.ok ? `✅ ${health.service} — ${health.note || "ok"}` : `❌ ${health.error || "error"}`}
            </div>
          )}

          {counts && (
            <div style={{ marginTop: 4, fontSize: 13 }}>
              Cards: <b>{counts.total}</b> · with text: <b>{counts.with_text}</b> · with image: <b>{counts.with_image}</b>
            </div>
          )}
        </div>

        <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
          <div>
            <label style={labelStyle}>Top K</label>
            <input
              type="number"
              min={1}
              max={20}
              value={k}
              onChange={(e) => setK(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
              style={{ ...inputStyle, width: "100%" }}
              autoComplete="off"
            />
          </div>
          <div>
            <label style={labelStyle}>w_text</label>
            <input
              type="range" min="0" max="1" step="0.05"
              value={wText}
              onChange={(e) => setWText(Number(e.target.value))}
              style={{ width: "100%" }}
            />
            <div style={{ fontSize: 12, opacity: 0.8 }}>{wText.toFixed(2)}</div>
          </div>
          <div>
            <label style={labelStyle}>w_image</label>
            <input
              type="range" min="0" max="1" step="0.05"
              value={wImage}
              onChange={(e) => setWImage(Number(e.target.value))}
              style={{ width: "100%" }}
            />
            <div style={{ fontSize: 12, opacity: 0.8 }}>{wImage.toFixed(2)}</div>
          </div>
        </div>
      </div>
    );
  }

  function SearchTextCard() {
    return (
      <div style={cardStyle}>
        <h3 style={{ marginTop: 0 }}>Text Search</h3>
        <label style={labelStyle}>Query</label>
        <input ref={textRef} defaultValue="" placeholder='e.g. "charizard base set"' style={inputStyle} autoComplete="off" />
        <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
          <button onClick={doTextSearch} style={buttonStyle} disabled={textLoading}>
            {textLoading ? "Searching…" : "Search"}
          </button>
        </div>
        {textErr && <div style={{ marginTop: 8, color: "#a00" }}>{textErr}</div>}
        <ResultsGrid results={textResults} />
      </div>
    );
  }

  function SearchImageCard() {
    return (
      <div style={cardStyle}>
        <h3 style={{ marginTop: 0 }}>Image URL Search</h3>
        <label style={labelStyle}>Image URL</label>
        <input ref={imgRef} defaultValue="" placeholder="https://images.pokemontcg.io/base1/4_hires.png" style={inputStyle} autoComplete="off" />
        <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
          <button onClick={doImageSearch} style={buttonStyle} disabled={imgLoading}>
            {imgLoading ? "Searching…" : "Search Image"}
          </button>
        </div>
        {imgErr && <div style={{ marginTop: 8, color: "#a00" }}>{imgErr}</div>}
        <ResultsGrid results={imgResults} />
      </div>
    );
  }

  function SearchHybridCard() {
    return (
      <div style={cardStyle}>
        <h3 style={{ marginTop: 0 }}>Hybrid Search (text + image)</h3>
        <label style={labelStyle}>Text hint (optional)</label>
        <input ref={hybridTextRef} defaultValue="" placeholder='e.g. "base charizard holographic"' style={inputStyle} autoComplete="off" />
        <label style={{ ...labelStyle, marginTop: 8 }}>Image URL (optional)</label>
        <input ref={hybridImgRef} defaultValue="" placeholder="https://images.pokemontcg.io/base1/4_hires.png" style={inputStyle} autoComplete="off" />
        <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
          <button onClick={doHybridSearch} style={buttonStyle} disabled={hyLoading}>
            {hyLoading ? "Searching…" : "Search Hybrid"}
          </button>
        </div>
        {hyErr && <div style={{ marginTop: 8, color: "#a00" }}>{hyErr}</div>}
        <ResultsGrid results={hyResults} />
      </div>
    );
  }

  function ResultsGrid({ results }) {
    if (!results || results.length === 0) return null;
    return (
      <div style={{ marginTop: 12 }}>
        <div style={gridStyle}>
          {results.map((r, i) => {
            const img = deriveImageUrl(r.api_id);
            return (
              <div key={r.api_id + "_" + i} style={resultCardStyle}>
                <div style={{ display: "flex", gap: 10 }}>
                  {img && (
                    <img
                      src={img}
                      alt={r.text || r.api_id}
                      loading="lazy"
                      style={{ width: 90, height: 125, objectFit: "cover", borderRadius: 8, background: "#0b1220" }}
                      onClick={() => openImage(r)}
                    />
                  )}
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{r.text || r.api_id}</div>
                      {"dist" in r && r.dist != null && (
                        <span style={badgeStyle}>dist {Number(r.dist).toFixed(3)}</span>
                      )}
                    </div>
                    {r.artist && <div style={{ fontSize: 12, opacity: 0.8 }}>Artist: {r.artist}</div>}
                    <div style={{ fontSize: 12, opacity: 0.8 }}>id: {r.api_id}</div>
                    <div style={{ marginTop: 6, display: "flex", gap: 8 }}>
                      <button style={miniBtn} onClick={() => openImage(r)}>Open image</button>
                      <button style={miniBtn} onClick={() => copyId(r.api_id)}>Copy id</button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <div style={containerStyle}>
        <HeaderCard />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <SearchTextCard />
          <SearchImageCard />
        </div>
        <SearchHybridCard />
        <div style={{ marginTop: 8, fontSize: 12, opacity: 0.7 }}>
          Tip: adjust <b>w_text</b> and <b>w_image</b> in the header, then run Hybrid.
        </div>
      </div>
    </div>
  );
}

/** ——— styles ——— */
const pageStyle = {
  minHeight: "100vh",
  background: "#0f172a",
  color: "#e2e8f0",
  padding: "24px 16px",
};
const containerStyle = {
  maxWidth: 1200,
  margin: "0 auto",
  display: "grid",
  gap: 16,
};
const cardStyle = {
  background: "#111827",
  border: "1px solid #1f2937",
  borderRadius: 14,
  padding: 16,
  boxShadow: "0 1px 2px rgba(0,0,0,0.15)",
};
const labelStyle = {
  display: "block",
  fontSize: 12,
  opacity: 0.9,
  marginBottom: 6,
  marginTop: 4,
};
const inputStyle = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: 10,
  border: "1px solid #334155",
  background: "#0b1220",
  color: "#e2e8f0",
  outline: "none",
};
const buttonStyle = {
  padding: "10px 14px",
  borderRadius: 10,
  background: "#22c55e",
  color: "#06290f",
  fontWeight: 700,
  border: "none",
  cursor: "pointer",
};
const gridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
  gap: 12,
};
const resultCardStyle = {
  background: "#0b1220",
  border: "1px solid #1f2937",
  borderRadius: 12,
  padding: 10,
};
const badgeStyle = {
  fontSize: 11,
  padding: "2px 6px",
  borderRadius: 8,
  background: "#1e293b",
  border: "1px solid #334155",
};
const miniBtn = {
  padding: "6px 8px",
  borderRadius: 8,
  background: "#0ea5e9",
  color: "#072635",
  fontWeight: 700,
  border: "none",
  cursor: "pointer",
};
