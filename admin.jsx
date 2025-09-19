import React from "react";

export default function Admin() {
  const [backend, setBackend] = React.useState("");
  const [token, setToken] = React.useState("");
  const [pageSize, setPageSize] = React.useState(60);
  const [limit, setLimit] = React.useState(60);
  const [concurrency, setConcurrency] = React.useState(3);
  const [offset, setOffset] = React.useState(0);
  const [out, setOut] = React.useState(null);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    const be = localStorage.getItem("backendUrl") || process.env.NEXT_PUBLIC_BACKEND_URL || "";
    setBackend(be);
  }, []);

  async function run() {
    if (!backend || !token) {
      alert("Set backend and admin token first.");
      return;
    }
    setLoading(true); setOut(null);
    try {
      const r = await fetch("/api/admin/backfill-images", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-backend": backend,
          "x-admin-token": token,
        },
        body: JSON.stringify({ limit, pageSize, concurrency, offset }),
      });
      const j = await r.json();
      setOut(j);
    } catch (e) {
      setOut({ ok: false, error: String(e) });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <h2 style={{ margin: 0 }}>Admin · Backfill Images (demo chunk)</h2>
        <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <label style={labelStyle}>Backend URL</label>
            <input value={backend} onChange={e => setBackend(e.target.value)} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Admin Token</label>
            <input value={token} onChange={e => setToken(e.target.value)} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Page Size</label>
            <input type="number" value={pageSize} onChange={e => setPageSize(Number(e.target.value)||60)} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Limit (rows in this call)</label>
            <input type="number" value={limit} onChange={e => setLimit(Number(e.target.value)||60)} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Concurrency</label>
            <input type="number" value={concurrency} onChange={e => setConcurrency(Number(e.target.value)||3)} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Offset</label>
            <input type="number" value={offset} onChange={e => setOffset(Number(e.target.value)||0)} style={inputStyle} />
          </div>
        </div>
        <div style={{ marginTop: 12 }}>
          <button onClick={run} style={buttonStyle} disabled={loading}>{loading ? "Running…" : "Run backfill chunk"}</button>
        </div>

        {out && (
          <pre style={{ marginTop: 12, background: "#0b1220", padding: 12, borderRadius: 10, border: "1px solid #1f2937", whiteSpace: "pre-wrap" }}>
{JSON.stringify(out, null, 2)}
          </pre>
        )}

        <div style={{ marginTop: 12, fontSize: 12, opacity: 0.8 }}>
          Note: This is for small demo batches (serverless time limits). For full backfill, keep using the PowerShell script locally.
        </div>
      </div>
    </div>
  );
}

const pageStyle = { minHeight: "100vh", background: "#0f172a", color: "#e2e8f0", padding: 16 };
const cardStyle = { background: "#111827", border: "1px solid #1f2937", borderRadius: 14, padding: 16, maxWidth: 960, margin: "0 auto" };
const labelStyle = { display: "block", fontSize: 12, opacity: 0.9, marginBottom: 6, marginTop: 4 };
const inputStyle = { width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #334155", background: "#0b1220", color: "#e2e8f0", outline: "none" };
const buttonStyle = { padding: "10px 14px", borderRadius: 10, background: "#22c55e", color: "#06290f", fontWeight: 700, border: "none", cursor: "pointer" };
