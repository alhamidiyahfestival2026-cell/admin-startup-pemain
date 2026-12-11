# Startup Futsal Ahafest 2026

Struktur (harus berada di ROOT repo GitHub):
- index.html          -> form pendaftaran tim
- admin/index.html    -> halaman admin (/admin)
- api/submit.js       -> proxy pendaftaran ke Google Sheets
- api/admin.js        -> proxy admin (cek PIN)
- apps-script/Code.gs -> kode Google Apps Script

## Environment Variables di Vercel
- APPS_SCRIPT_URL     = URL Web App Apps Script (akhiran /exec)
- APPS_SCRIPT_SECRET  = kata rahasia bebas (harus sama dengan Script Property SECRET)
- ADMIN_PIN           = PIN login panitia

Setelah mengubah variabel: Deployments > Redeploy.
