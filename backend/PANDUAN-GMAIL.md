# Mengaktifkan email lupa sandi

1. Buka akun Google pengirim, aktifkan **Verifikasi 2 Langkah**.
2. Buka https://myaccount.google.com/apppasswords, buat App Password (16 huruf), salin tanpa spasi.
3. Salin `.env.example` menjadi `.env`, isi `GMAIL_USER` dan `GMAIL_APP_PASSWORD`.
4. Jalankan `node test-mail.js`. Kalau tertulis "Berhasil", cek kotak masuk Gmail pengirim.
5. Jalankan `node server.js`. Terminal harus menampilkan "Gmail siap mengirim kode lupa sandi."

Kode 6 digit berlaku 10 menit, dan bisa dikirim ulang setiap 1 menit.
