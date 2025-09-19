export default async function handler(req, res) {
  try {
    const backend = req.headers["x-backend"] || process.env.NEXT_PUBLIC_BACKEND_URL;
    if (!backend) {
      return res.status(400).json({ ok: false, error: "Missing backend URL. Set NEXT_PUBLIC_BACKEND_URL or send x-backend header." });
    }

    const [hR, cR] = await Promise.all([
      fetch(`${backend}/health`),
      fetch(`${backend}/cards/count`),
    ]);

    const health = await hR.json().catch(() => ({ ok: false, error: "bad health json" }));
    const counts = await cR.json().catch(() => null);

    return res.status(200).json({ ok: true, health, counts });
  } catch (e) {
    return res.status(500).json({ ok: false, error: String(e) });
  }
}
