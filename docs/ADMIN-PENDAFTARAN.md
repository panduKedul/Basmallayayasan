# Panduan admin: pendaftaran acara

Pendaftaran memakai **Netlify Forms** (bawaan hosting, tanpa Google Form). Setiap acara punya formulir sendiri bernama `daftar-<id acara>`, jadi datanya terpisah per acara.

## Menambah acara
1. Edit `web/src/data/jadwal.json`, tambah satu objek:
   - `id` (huruf kecil, tanda hubung, unik), `judul`, `jenis` (`kajian`, `seminar`, atau `kelas`), `tanggal` (`YYYY-MM-DD`), `mulai`, `selesai` (WIB), `tempat`, `mode` (`luring` atau `daring`), `pemateri`, `deskripsi`.
   - `biaya`: `0` = gratis, angka rupiah = berbayar (formulir otomatis menampilkan biaya dan kolom bukti pembayaran).
   - `kuota`: `0` = tanpa batas (angka hanya tampil sebagai informasi; penutupan pendaftaran dilakukan manual dengan menghapus acaranya atau mengubah tanggal).
   - `foto`: kosong, atau jalur banner (lihat `web/foto-asli/README.md`).
2. `git add`, `git commit`, `git push`. Situs otomatis dibangun ulang; halaman `/jadwal/daftar/<id>/` dan formulirnya ikut dibuat.

## Mengunduh data peserta
1. Buka dasbor Netlify, pilih project **basmallacenter**.
2. Menu **Forms**. Setiap acara muncul sebagai satu formulir `daftar-<id>`.
3. Buka formulirnya, lalu **Export CSV** (satu berkas CSV per acara, bisa dibuka di Excel).
4. Bukti pembayaran yang diunggah tersedia sebagai tautan pada kolom `bukti` (hanya admin yang login yang bisa membukanya).

## Pemberitahuan dan pengamanan
- Di **Forms > Form notifications** bisa diaktifkan email setiap ada pendaftar baru.
- Spam ditahan dengan kolom jebakan (`bot-field`) dan penyaringan Netlify; bisa ditambah reCAPTCHA di pengaturan Netlify.
- Paket gratis Netlify membatasi jumlah kiriman formulir per bulan. Pantau di **Forms > Usage**; acara besar mungkin butuh paket lebih tinggi atau backend sendiri (lihat PRD bagian 17).
- Hapus data peserta setelah acara dan pelaporan selesai (sesuai kebijakan privasi).

## Batasan
- Formulir hanya aktif di situs Basmalla Center (`basmallacenter.netlify.app`).
- Pembayaran belum otomatis: instruksi dikirim panitia manual, bukti diunggah peserta. Pembayaran online masuk rencana (PRD bagian 17).
- Netlify mendeteksi formulir saat build; formulir acara baru baru muncul di dasbor setelah situs selesai dibangun ulang.
