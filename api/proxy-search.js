export default async function handler(req, res) {
  try {
    const backend = req.headers["x-backend"] || process.env.NEXT_PUBLIC_BACKEND_URL;
    if (!backend) {
      return res.status(400).json({ ok: false, error: "Missing backend URL. Set NEXT_PUBLIC_BACKEND_URL or send x-backend header." });
    }

    const { mode = "text", query = "", image_url = "", k = "8", w_text = "", w_image = "" } = req.query;

    const u = new URL(`${backend}/api/search`);
    u.searchParams.set("mode", mode);
    u.searchParams.set("k", String(k));
    if (query) u.searchParams.set("query", query);
    if (image_url) u.searchParams.set("image_url", image_url);
    if (w_text !== "") u.searchParams.set("w_text", String(w_text));
    if (w_image !== "") u.searchParams.set("w_image", String(w_image));

    const r = await fetch(u.toString());
    const text = await r.text();
    res.status(r.status);
    res.setHeader("Content-Type", r.headers.get("content-type") || "application/json");
    return res.send(text);
  } catch (e) {
    return res.status(500).json({ ok: false, error: String(e) });
  }
}
