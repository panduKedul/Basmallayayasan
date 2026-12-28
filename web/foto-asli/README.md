# Foto asli

Taruh foto di sini, lalu jalankan `npm run foto` di folder `web/`. Hasilnya WebP di `web/public/foto/`.

| Folder | Untuk | Hasil |
|---|---|---|
| `banner/` | Banner acara (kartu jadwal, popover kalender, halaman pendaftaran) | dipotong 16:9, 1200x675 px |
| `umum/` | Foto lain (artikel, galeri) | lebar maksimal 1600 px |

## Templat banner acara
- Ukuran ideal 1200x675 px (16:9). Foto lain dipotong otomatis ke 16:9 dengan fokus ke bagian yang paling menonjol.
- Taruh objek penting (wajah pemateri, judul) di tengah; tepi atas-bawah bisa terpotong.
- Hindari teks kecil di foto; judul acara sudah tampil di kartu.
- Nama berkas menjadi alamat foto: `banner/kajian-waris.jpg` menjadi `/foto/kajian-waris.webp`.
- Pasang ke acara di `src/data/jadwal.json`: `"foto": "/foto/kajian-waris.webp"`.
- Tanpa foto, situs menampilkan banner bawaan bermotif sesuai jenis acara.

Berkas di folder ini tidak ikut diterbitkan (bisa ikut tersimpan di Git bila ukurannya wajar).
