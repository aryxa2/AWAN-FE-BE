# TransitIn HTTP API

Backend: `http://127.0.0.1:8000/api`. Frontend memanggil `/api` pada port 5173 melalui reverse proxy. Respons JSON UTF-8 dan `Cache-Control: no-store`.

| Metode | Path | Autentikasi | Kegunaan |
|---|---|---|---|
| GET | `/health` | Tidak | Status layanan |
| POST | `/register` | Tidak | Buat akun pengelola |
| POST | `/login` | Tidak | Buat sesi cookie |
| POST | `/forgot-password` | Tidak | Simulasi permintaan reset; tidak mengirim email |
| GET | `/me` | Ya | Pengelola saat ini |
| POST | `/logout` | Ya | Hapus sesi |
| POST | `/settings` | Ya | Simpan nama dan interval refresh |
| GET | `/dashboard?period=today` | Ya | Ringkasan metrik |
| GET | `/activity?period=today` | Ya | Grafik per jam |
| GET | `/cameras` | Ya | Daftar kamera |
| GET | `/cameras/CAM-01` | Ya | Detail kamera dan riwayat contoh |
| GET | `/stations` | Ya | Daftar stasiun, titik SVG, kondisi kamera |
| GET | `/schedules` | Ya | Jadwal dengan filter |

`period`: `today`, `yesterday`, `7d`, `30d`. Filter jadwal: `service=KRL|MRT|LRT`, `station=dukuh|manggarai|sudirman|tanah|hi|juanda`, `q=teks`, `order=asc|desc`. Kosong berarti semua.

POST membutuhkan `Content-Type: application/json` dan `X-TransitIn-Client: web`. Jika Origin dikirim, nilainya harus origin lokal yang diizinkan. Gunakan cookie hasil login pada endpoint terproteksi. Request body maksimum 16 KiB.

## Contoh PowerShell (HTTP langsung ke backend)

```powershell
$apiBase = 'http://127.0.0.1:8000/api'
$apiHeaders = @{ 'X-TransitIn-Client' = 'web' }
$loginBody = @{ email='admin@transitin.id'; password='sandi123'; remember=$false } | ConvertTo-Json
Invoke-RestMethod -Uri "$apiBase/login" -Method Post -ContentType 'application/json' -Headers $apiHeaders -Body $loginBody -SessionVariable transitSession
Invoke-RestMethod -Uri "$apiBase/dashboard?period=today" -WebSession $transitSession
Invoke-RestMethod -Uri "$apiBase/schedules?service=MRT" -WebSession $transitSession
Invoke-RestMethod -Uri "$apiBase/logout" -Method Post -ContentType 'application/json' -Headers $apiHeaders -Body '{}' -WebSession $transitSession
```

Ubah port jika memakai opsi startup khusus. Pengujian langsung ini menegaskan backend dapat berkomunikasi melalui HTTP tanpa merender frontend.

## Payload

Registrasi:

```json
{
  "name": "Pengelola Uji",
  "email": "pengelola@example.test",
  "invitation": "TRANSITIN-ADM-2025",
  "password": "ContohAwan123",
  "password_confirmation": "ContohAwan123",
  "accept_terms": true
}
```

Pengaturan:

```json
{"name":"Pengelola Uji","refresh_seconds":30}
```

Interval yang diizinkan: 0 (manual), 30, 60 detik.

Contoh ringkasan:

```json
{
  "metrics": {"period":"today","total_accounts":12480,"active_users":1284,"online_users":186},
  "cctv": {"total":4,"online":3},
  "sample": true,
  "updated_at": "<waktu backend dimulai, ISO 8601>"
}
```

## Status respons

200 berhasil; 201 akun dibuat; 400 validasi gagal; 401 belum login/sesi berakhir; 403 origin/header ditolak; 404 tidak ditemukan; 405 metode tidak didukung; 409 email sudah terdaftar; 413 body terlalu besar; 415 bukan JSON; 429 terlalu banyak percobaan; 500 kesalahan server; 502 backend tidak dapat dijangkau oleh proxy.

Format error: `{"error":"Pesan yang dapat ditampilkan frontend"}`. Tidak ada password/hash yang dikirim melalui endpoint profil.

Sesi standar 8 jam; Ingat saya 7 hari. Logout menghapus token dari database, bukan hanya menghapus tampilan. Rate limit lokal: login 8 percobaan/menit, registrasi dan reset 5/menit per alamat IP. Server hanya untuk penggunaan lokal dan cookie belum menggunakan `Secure` karena demonstrasi menggunakan HTTP loopback.
