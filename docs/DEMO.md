# Skenario demonstrasi Tugas 11 nomor 2

1. Jalankan `START-WINDOWS.bat`. Tunjukkan terminal berisi alamat frontend 5173 dan backend 8000.
2. Buka `http://127.0.0.1:5173`, lalu DevTools (F12) → Network → Fetch/XHR.
3. Klik Pakai akun demo → Masuk. Tunjukkan `POST /api/login`, payload JSON, status 200, dan respons user. Jangan membagikan cookie sesi.
4. Tunjukkan `GET /api/dashboard` beserta respons JSON dan kecocokan angka dengan kartu dashboard.
5. Ubah periode ke 7 hari. Tunjukkan query `period=7d` dan perubahan angka aktif/grafik.
6. Pada jadwal, pilih MRT. Tunjukkan `GET /api/schedules?service=MRT...` dan dua jadwal yang cocok.
7. Buka detail kamera offline: nilai orang tidak tersedia. Jelaskan kamera dan jadwal adalah simulasi, tetapi HTTP dan pembacaan database berjalan.
8. Klik Keluar → Aktifkan akun. Isi akun uji baru, Pakai kode uji, kata sandi minimal 8 karakter dan konfirmasi, centang persetujuan, lalu Buat akun. Tunjukkan `POST /api/register` dengan status 201.
9. Masuk memakai akun baru. Ubah nama di Pengaturan, muat ulang browser, dan tunjukkan perubahan tersimpan.
10. Jalankan `py -3 -m unittest discover -s tests -v`. Tunjukkan hasil tes.
11. Tunjukkan source frontend/backend pada GitHub dan unggah ZIP ke LMS.

Penjelasan singkat: "Frontend TransitIn menggunakan Fetch untuk mengirim HTTP GET/POST. Reverse proxy meneruskan request ke backend Python pada port 8000. Backend memvalidasi sesi, membaca atau menulis SQLite, lalu mengembalikan JSON untuk ditampilkan frontend."

Program dapat dijalankan lokal untuk menunjukkan HTTP. Instruksi soal yang diberikan meminta source di GitHub; deployment publik/backend cloud tidak disebut sebagai syarat tambahan.
