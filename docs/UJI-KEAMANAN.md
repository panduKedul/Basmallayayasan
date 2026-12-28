# Uji keamanan website Yayasan Basmalla

## Rancangan yang mengurangi serangan

| Pilihan | Dampak |
|---|---|
| Situs statis, tanpa server dan tanpa basis data | Tidak ada SQL injection, tidak ada sesi, tidak ada data pengguna yang tersimpan |
| Kalkulator berjalan di browser | Data harta dan keluarga **tidak pernah dikirim ke server** |
| CSP ketat (`script-src 'self'; style-src 'self'`), tanpa `unsafe-inline` | Skrip atau gaya sisipan diblokir. Aturan lengkap ada di `web/public/_headers` dan meta tag |
| Hasil kalkulator dibuat dengan `textContent`, bukan `innerHTML` | Tidak ada jalur XSS dari isian |
| Kolom isian bertipe `number`, plus validasi ketat di mesin (bilangan bulat, rentang) | Masukan aneh ditolak |
| Huruf dan ikon di-host sendiri | Tanpa pelacak, tanpa CDN pihak ketiga |
| Tautan rujukan `rel="noopener noreferrer"`, tautan pendaftaran hanya `https:` | Mencegah tabnabbing dan skema `javascript:` |
| Berkas `.ics` meloloskan `\`, `;`, `,`, dan baris baru | Mencegah penyisipan baris pada berkas kalender |

## Pengujian yang sudah dijalankan (2026-12-28)

| Uji | Hasil |
|---|---|
| 31 uji unit mesin waris, termasuk 6.000 kombinasi acak (jumlah bagian selalu tepat 1, tidak ada bagian negatif) | Lolos |
| `scripts/uji-visual.mjs`: 6 halaman x 2 ukuran layar x terang/gelap, galat konsol, permintaan gagal, geser horizontal | Lolos (setelah memperbaiki tabel yang melebar di HP) |
| Uji XSS: nilai `<img src=x onerror=...>` dipaksa ke kolom harta | Tidak dieksekusi, tidak ada elemen `img` di hasil |
| Hasil build tidak memuat `style=` atau `<script>`/`<style>` inline | Lolos |
| Tidak ada permintaan jaringan ke domain luar saat halaman dimuat | Lolos (satu-satunya URL luar adalah tautan `href` rujukan) |
| `npm audit` | 5 temuan (3 sedang, 2 tinggi) di rantai `svgo > css-what/domutils` milik Astro. Ini alat **build** yang hanya memproses SVG milik sendiri, tidak berjalan di browser pengunjung. Dipantau; jangan turunkan Astro sebagai "perbaikan" karena `npm audit fix --force` menawarkan versi lama. |

## Belum dilakukan

- **Uji header HTTP nyata.** `astro preview` tidak menyajikan `_headers`. Header (CSP, HSTS, dst.) baru bisa diuji setelah dipasang di hosting (Netlify atau Cloudflare Pages membaca berkas `_headers`). Untuk hosting lain, salin isinya ke konfigurasi server.
- **Uji penetrasi dengan Strix.** Terhalang dua hal: Docker Desktop belum menyala di PC ini, dan Strix butuh kunci API LLM milik Pandu. Langkah di bawah.
- Tinjauan aksesibilitas otomatis (axe/Lighthouse) dan uji layar baca.

## Menjalankan Strix (dilakukan Pandu)

1. Jalankan Docker Desktop sampai statusnya "Engine running".
2. Pasang Strix dari PyPI (bukan skrip `curl | bash`):
   ```powershell
   python -m pip install --user pipx
   python -m pipx ensurepath
   pipx install strix-agent
   ```
3. Siapkan kunci LLM di sesi PowerShell yang sama (jangan ditulis ke berkas proyek):
   ```powershell
   $env:STRIX_TELEMETRY = "0"
   $env:STRIX_LLM = "<penyedia/model sesuai docs.strix.ai>"
   $env:LLM_API_KEY = "<kunci API Anda>"
   ```
4. Jalankan situs lokal, lalu pindai:
   ```powershell
   cd "E:\AI Agent\Yayasan Basmalla\web"
   npm run build
   npx astro preview --port 4321 --host 0.0.0.0
   # di jendela lain:
   strix -n --target http://host.docker.internal:4321 --scan-mode quick
   ```
   Alamat `host.docker.internal` dan opsi `--scan-mode` perlu dicek ke `docs.strix.ai` untuk versi yang terpasang.
5. Jangan pindai domain mana pun yang bukan milik yayasan.
6. Biaya: setiap pemindaian memakai token LLM. Mulai dengan `--scan-mode quick`.

Karena situs ini statis, temuan yang mungkin muncul umumnya soal header, CSP, dan konfigurasi hosting, bukan celah aplikasi. Setelah ada hosting nyata, uji ulang terhadap URL tersebut.
