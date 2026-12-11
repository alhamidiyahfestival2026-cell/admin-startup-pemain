// Serverless function Vercel untuk halaman /admin.
// PIN dicek di sini (ADMIN_PIN), lalu permintaan diteruskan ke Google Apps Script
// bersama kunci rahasia (APPS_SCRIPT_SECRET).
const crypto = require("crypto");

function samaPersis(a, b) {
  const ha = crypto.createHash("sha256").update(String(a)).digest();
  const hb = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const { ADMIN_PIN, APPS_SCRIPT_URL, APPS_SCRIPT_SECRET } = process.env;
  if (!ADMIN_PIN || !APPS_SCRIPT_URL) {
    return res.status(500).json({ ok: false, error: "ADMIN_PIN / APPS_SCRIPT_URL belum diatur di Vercel" });
  }

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  body = body || {};

  if (!body.pin || !samaPersis(body.pin, ADMIN_PIN)) {
    return res.status(200).json({ ok: false, error: "PIN salah." });
  }

  if (!["ambil", "catat"].includes(body.aksi)) {
    return res.status(200).json({ ok: false, error: "Aksi tidak dikenal." });
  }

  const { pin, ...isi } = body;

  try {
    const r = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ ...isi, secret: APPS_SCRIPT_SECRET || "" }),
      redirect: "follow"
    });
    const text = await r.text();
    let json;
    try {
      json = JSON.parse(text);
    } catch {
      return res.status(502).json({ ok: false, error: "Respons Google Apps Script tidak valid" });
    }
    return res.status(200).json(json);
  } catch (err) {
    return res.status(502).json({ ok: false, error: "Gagal menghubungi Google Sheets" });
  }
};
