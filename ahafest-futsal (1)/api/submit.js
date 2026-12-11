// Serverless function Vercel: meneruskan data form ke Google Apps Script.
// URL Apps Script disimpan di Environment Variable APPS_SCRIPT_URL (bukan di kode).
module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const url = process.env.APPS_SCRIPT_URL;
  if (!url) {
    return res.status(500).json({ ok: false, error: "APPS_SCRIPT_URL belum diatur di Vercel" });
  }

  try {
    let data = req.body;
    if (typeof data === "string") {
      try { data = JSON.parse(data); } catch { data = {}; }
    }
    const body = JSON.stringify({ ...data, secret: process.env.APPS_SCRIPT_SECRET || "" });
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body,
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
