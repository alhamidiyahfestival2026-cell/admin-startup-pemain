// Google Apps Script - Startup Futsal Ahafest 2026
// Pasang di Google Sheets: Extensions > Apps Script.
// Project Settings > Script Properties: tambahkan SECRET (sama dengan APPS_SCRIPT_SECRET di Vercel).

function sheet_(name, header) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName(name);
  if (!s) {
    s = ss.insertSheet(name);
    s.appendRow(header);
    s.setFrozenRows(1);
  }
  return s;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents);
    const secret = PropertiesService.getScriptProperties().getProperty("SECRET");
    if (secret && d.secret !== secret) return json_({ ok: false, error: "Tidak diizinkan." });

    if (d.aksi === "ambil") return json_({ ok: true, pemain: ambil_() });
    if (d.aksi === "catat") { catat_(d); return json_({ ok: true, pemain: ambil_() }); }
    daftar_(d);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

function daftar_(d) {
  if (!d.tim || !d.official || !Array.isArray(d.pemain) || !d.pemain.length) {
    throw new Error("Data pendaftaran tidak lengkap.");
  }
  const daftar = sheet_("Pendaftaran", ["Waktu", "Tim", "Official", "Status", "Nama", "Nomor"]);
  const stat = sheet_("Statistik", ["Tim", "Nomor", "Nama", "Status", "Gol", "Kuning", "Merah"]);

  const ada = daftar.getDataRange().getValues().slice(1)
    .some(r => String(r[1]).trim().toLowerCase() === d.tim.trim().toLowerCase());
  if (ada) throw new Error("Tim " + d.tim + " sudah terdaftar.");

  const now = new Date();
  d.pemain.forEach(p => {
    daftar.appendRow([now, d.tim, d.official, p.status, p.nama, Number(p.nomor)]);
    stat.appendRow([d.tim, Number(p.nomor), p.nama, p.status, 0, 0, 0]);
  });
}

function ambil_() {
  const stat = sheet_("Statistik", ["Tim", "Nomor", "Nama", "Status", "Gol", "Kuning", "Merah"]);
  return stat.getDataRange().getValues().slice(1)
    .filter(r => r[0] !== "")
    .map(r => ({
      tim: String(r[0]), nomor: String(r[1]), nama: String(r[2]), status: String(r[3]),
      gol: Number(r[4]) || 0, kuning: Number(r[5]) || 0, merah: Number(r[6]) || 0
    }));
}

function catat_(d) {
  if (!d.tim || !Array.isArray(d.catatan) || !d.catatan.length) throw new Error("Data hasil tidak lengkap.");
  const stat = sheet_("Statistik", ["Tim", "Nomor", "Nama", "Status", "Gol", "Kuning", "Merah"]);
  const log = sheet_("Log", ["Waktu", "Pertandingan", "Tim", "Nomor", "Nama", "Gol", "Kuning", "Merah"]);

  const range = stat.getDataRange();
  const values = range.getValues();
  const now = new Date();
  const baruLog = [];

  d.catatan.forEach(c => {
    const i = values.findIndex((r, idx) =>
      idx > 0 && String(r[0]) === d.tim && Number(r[1]) === Number(c.nomor));
    if (i < 0) throw new Error("Pemain nomor " + c.nomor + " tidak ditemukan di tim " + d.tim + ".");
    const gol = Number(c.gol) || 0, kuning = Number(c.kuning) || 0, merah = Number(c.merah) || 0;
    values[i][4] = (Number(values[i][4]) || 0) + gol;
    values[i][5] = (Number(values[i][5]) || 0) + kuning;
    values[i][6] = (Number(values[i][6]) || 0) + merah;
    baruLog.push([now, d.laga || "", d.tim, Number(c.nomor), values[i][2], gol, kuning, merah]);
  });

  range.setValues(values);
  log.getRange(log.getLastRow() + 1, 1, baruLog.length, 8).setValues(baruLog);
}
