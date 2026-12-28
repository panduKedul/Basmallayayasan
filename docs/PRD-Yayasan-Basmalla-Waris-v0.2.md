# PRD: Basmalla Center, Modul Ilmu Waris (Faraidh)

Versi 0.2 (draf kerja, menggantikan v0.1) | 2026-12-28 | Penyusun: Pandu + Claude
Status: **draf untuk ditinjau tim lain.** Isi fiqih wajib ditinjau ustadz/ulama sebelum tayang.

## 1. Maksud dan alasan

Basmalla Center ingin punya website pembelajaran fiqih Islam. Modul pertama adalah **ilmu waris (faraidh)**. Modul lain menyusul, jadi struktur harus mudah ditambah.

Alasan memulai dari waris: masyarakat sering bingung soal pembagian warisan, sumber di internet sering saling bertentangan, dan kalkulator waris yang ada memberi hasil berbeda untuk kasus yang sama karena perlakuan sisa harta (radd) dan mazhab tidak dijelaskan.

## 2. Pengguna (asumsi, belum dikonfirmasi)

1. **Pembelajar awam**: ingin paham dasar dan menghitung kasus keluarga sendiri.
2. **Pelajar/santri**: butuh materi bertingkat dan latihan.
3. **Pengajar/pengurus yayasan**: butuh bahan ajar, jadwal kajian, dan rujukan.

## 3. Tujuan, bukan-tujuan, anti-tujuan

**Tujuan**
- Materi waris bertingkat: dasar sampai lanjut, setiap klaim ada rujukan.
- Kalkulator yang menampilkan **langkah hitung** dan **mazhab/aturan yang dipakai**.
- Jadwal kajian dan seminar yang mudah diperbarui tim.
- Tanya jawab kejadian umum di Beranda.
- Mudah direvisi tim lain: isi ada di berkas teks, bukan tertanam di kode.

**Bukan-tujuan (versi ini)**
- Bukan pengganti fatwa, ustadz, atau Pengadilan Agama.
- Belum ada akun pengguna, pembayaran, atau forum.
- Belum menghitung seluruh kasus langka (lihat §7.4).

**Anti-tujuan (gagal walau tampak jalan)**
- Kalkulator memberi angka tanpa menyebut asumsi.
- Ada hukum fiqih tanpa sumber, atau tercampur antar mazhab tanpa tanda.
- Orang awam menganggap hasil kalkulator sebagai putusan final.

## 4. Halaman dan fitur

| Halaman | Isi |
|---|---|
| Beranda | Hero, jalur belajar 4 tingkat, 3 kajian terdekat, Tanya Jawab kejadian umum, catatan mazhab |
| Materi | 4 tingkat, bab per bab, ayat Arab + terjemah, tabel, contoh kasus, kotak "Perbedaan pendapat", rujukan, kuis singkat |
| Jadwal | Daftar kajian/seminar, filter jenis, tombol tambah ke kalender (berkas .ics) |
| Kalkulator | Input harta dan ahli waris, pilih aturan, hasil + langkah hitung + peringatan |

Navigasi: Beranda, Materi, Jadwal, Kalkulator. Tombol mode terang/gelap.

## 5. Isi materi

| Tingkat | Bab |
|---|---|
| 1 Dasar | Pengertian dan hukum belajar faraidh; dalil (QS An-Nisa 7, 8, 11, 12, 13, 14, 33, 176); rukun dan syarat; penghalang waris (budak, pembunuhan, beda agama); hak atas harta sebelum dibagi (biaya jenazah, hutang, wasiat 1/3) |
| 2 Ahli waris | Daftar ahli waris laki-laki dan perempuan; tiga golongan (ashabul furudh, ashabah, dzawil arham); bagian pasti: 1/2, 1/4, 1/8, 2/3, 1/3, 1/6 |
| 3 Hitungan | Asal masalah dan KPK; ashabah (bin-nafsi, bil-ghair, ma'al-ghair); hijab (penghalang karena ada ahli waris lain); 'aul; radd; langkah baku menghitung |
| 4 Lanjut | Gharrawain; musyarrakah (himariyah); akdariyah; kakek bersama saudara; dzawil arham; waris dalam KHI (hibah, wasiat wajibah, harta bersama); kasus khusus (hamil, hilang, meninggal bersamaan) |

Aturan konten:
- Setiap bab memuat bagian **Rujukan** dan bila ada **Perbedaan pendapat**.
- Ayat Arab dan terjemah diambil dari sumber digital terstandar, tidak diketik ulang.
- Hadits: perawi dan kitab disebut. Status tinjau ditandai.
- Mazhab dasar: **Syafi'i**, karena dipakai luas di Indonesia. Aturan **KHI** ditampilkan sebagai pembanding.

## 6. Tanya Jawab Beranda (daftar awal, 12 pertanyaan)

1. Suami meninggal, istri dan 2 anak: berapa bagian masing-masing?
2. Orang tua meninggal, anak laki-laki dan perempuan: kenapa 2:1?
3. Apakah harta bersama dibagi dua dulu sebelum jadi warisan?
4. Hutang dan biaya pemakaman, mana didahulukan?
5. Wasiat boleh berapa? Boleh untuk ahli waris?
6. Anak angkat dapat warisan?
7. Anak di luar nikah dapat warisan?
8. Beda agama, apakah tetap mewarisi?
9. Anak perempuan saja, apakah saudara laki-laki pewaris ikut dapat?
10. Cucu dari anak yang sudah meninggal lebih dulu: apakah dapat?
11. Warisan boleh dibagi rata secara damai (takharuj)?
12. Kapan warisan dibagi, boleh ditunda?

Jawaban singkat, memuat tautan ke bab dan rujukan. Tim dapat menambah.

## 7. Kalkulator

### 7.1 Masukan
Harta bersih awal, hutang, biaya jenazah, wasiat, persen harta bersama (opsional), jumlah tiap ahli waris, pilihan aturan.

### 7.2 Aturan yang bisa dipilih
- **A. Syafi'i klasik**: sisa setelah furudh tanpa ashabah masuk Baitul Mal (tanpa radd).
- **B. Syafi'i dengan KHI**: radd ke ahli waris furudh selain suami/istri (Pasal 193), ayah 1/3 bila tanpa anak (Pasal 177), cucu sebagai ahli waris pengganti (Pasal 185), dan kolom wasiat wajibah anak/orang tua angkat (Pasal 209, total dengan wasiat maks 1/3).
- Kedua aturan: 'aul bila jumlah bagian lebih dari 1 (KHI Pasal 192).
- Asumsi Pasal 185: satu garis anak laki-laki dan satu garis anak perempuan yang wafat lebih dulu; Pasal 173 (penghalang) tidak otomatis.
- Perubahan dari v0.1: opsi B dulu hanya radd dan bernama menyesatkan; kini mencakup Pasal 177, 185, 193, 209. Tafsir Pasal 177 dan 185 tetap perlu disahkan ulama/praktisi hukum sebelum rilis publik.

### 7.3 Keluaran
Tabel ahli waris: bagian pecahan, penghalang bila ada, nominal. Langkah hitung bernomor. Daftar asumsi. Peringatan.

### 7.4 Cakupan dan batasnya
Dihitung: pasangan, anak, cucu dari anak laki-laki, ayah, ibu, kakek, nenek (dari ibu dan dari ayah), saudara kandung/seayah/seibu, keponakan, paman, sepupu (ashabah jauh). Kasus khusus: gharrawain, akdariyah, 'aul, radd, kakek bersama saudara (metode Zaid bin Tsabit).
**Tidak dihitung, ditandai "konsultasikan"**: dzawil arham, budak dan wala', janin, orang hilang, meninggal bersamaan, kasus gabungan di luar daftar di atas, takharuj, dan banyak anak yang wafat lebih dulu per garis (Pasal 185).

### 7.5 Jaminan mutu
Hitungan memakai pecahan eksak (bukan desimal). Jumlah bagian selalu dicek = 1. Kasus uji diambil dari buku faraidh. Tim ulama mengesahkan kasus uji sebelum rilis.

## 8. Desain

- Warna dasar: putih, hijau soft, kuning soft. Mode gelap menyesuaikan.
- Nada: tenang, jelas, terpercaya. Bukan gaya anak-anak.
- Huruf Arab: Amiri (ukuran besar). Huruf isi: Plus Jakarta Sans atau Inter. Di-host sendiri, tanpa CDN.
- Aksesibilitas: kontras teks 4.5:1, fokus keyboard terlihat, hormati `prefers-reduced-motion`, ikon SVG, layar 375/768/1024/1440.

Token warna terang: latar `#FBFCF8`, permukaan `#FFFFFF`, hijau utama `#2F6B4F`, hijau lembut `#E6F2EA`, kuning lembut `#FBF3D5`, kuning aksen `#E9C766`, teks `#1F2A24`, teks redup `#56655C`, garis `#DCE6DF`.
Token gelap: latar `#0F1714`, permukaan `#16211C`, hijau utama `#7CC7A0`, kuning aksen `#E8CC7A`, teks `#E8F0EB`, teks redup `#9DB0A5`, garis `#2A3A32`.

## 9. Pendekatan teknis

| Opsi | Kelebihan | Kekurangan |
|---|---|---|
| **A. Astro situs statis + Markdown + TypeScript** | Isi di Markdown/JSON mudah direvisi tim; tanpa server, serangan jauh lebih sedikit; cepat | Jadwal diubah lewat berkas, bukan panel admin |
| B. Next.js + database + panel admin | Admin nyaman | Server, login, database: permukaan serangan besar untuk versi awal |
| C. WordPress | Tim familiar | Kalkulator kustom dan keamanan plugin repot |

**Dipilih A (pilihan Claude, belum disetujui Pandu secara eksplisit).** Panel admin bisa ditambah nanti bila tim butuh.

Rincian: Astro, TypeScript, kalkulator sebagai modul murni yang diuji Vitest, huruf lewat paket `@fontsource`, tanpa skrip pihak ketiga, header keamanan (CSP ketat) lewat berkas konfigurasi hosting.

## 10. Keamanan dan pengujian

- Tanpa backend dan tanpa basis data pada v0.1: tidak ada input yang disimpan.
- Semua masukan kalkulator dibatasi (angka, rentang, panjang).
- Dependensi dikunci (`package-lock.json`) dan dicek `npm audit`.
- Uji penetrasi dengan **Strix** (`usestrix/strix`) pada salinan lokal, hanya ke website milik sendiri.
- Audit skill dan plugin di PC: dicatat di `docs/AUDIT-SKILL.md`.

## 11. Ukuran sukses

- Semua uji kalkulator lolos, tiap kasus punya rujukan buku.
- Skor Lighthouse aksesibilitas >= 95.
- Tim ulama meninjau semua bab tingkat 1-3 sebelum tayang.

## 12. Risiko

| Risiko | Penanganan |
|---|---|
| Kesalahan hukum fiqih | Tinjau ulama, tanda "perlu ditinjau" di tiap bab, rujukan wajib |
| Pengguna menganggap hasil sebagai putusan | Peringatan di hasil, tautan konsultasi ke ustadz/Pengadilan Agama |
| Perbedaan mazhab membingungkan | Aturan dipilih eksplisit, hasil menyebut aturan |
| Kasus di luar cakupan salah dihitung | Kalkulator menolak dan menjelaskan, tidak menebak |

## 13. Pertanyaan terbuka untuk tim

1. Mazhab dasar resmi yayasan? (diasumsikan Syafi'i + pembanding KHI)
2. Nama domain, logo, dan kontak yayasan.
3. Siapa ustadz peninjau, dan alurnya.
4. Jadwal awal kajian (tanggal, tempat, pemateri, tautan pendaftaran).
5. Perlu panel admin untuk jadwal?
6. Boleh dimasukkan pembahasan waris non-Muslim/hukum perdata sebagai perbandingan?

## 14. Status pelaksanaan (2026-12-28)

| Bagian | Status |
|---|---|
| Situs 4 halaman (Beranda, Materi, Jadwal, Kalkulator), terang/gelap, responsif | Selesai, diuji di 375 dan 1280 px |
| 14 bab materi, 4 tingkat | Draf, **menunggu tinjauan ustadz** |
| 12 Tanya Jawab | Draf, menunggu tinjauan ustadz |
| Kalkulator | Selesai; 38 uji lolos; KHI Pasal 177/185/193/209 dihitung; belum disahkan ulama |
| Jadwal | Kerangka dengan **2 data contoh berlabel**; isi nyata dari tim |
| Uji keamanan sendiri | Selesai (lihat `UJI-KEAMANAN.md`) |
| Uji Strix | **Belum**: Docker belum menyala dan perlu kunci API LLM dari Pandu |
| Audit skill/plugin | Selesai (lihat `AUDIT-SKILL.md`) |
| Repositori GitHub | Selesai: `panduKedul/Basmallayayasan`, branch `main` |
| Hosting Netlify + auto-deploy | `netlify.toml` siap; sambungan repo di dasbor Netlify perlu dicek (lihat §15) |

## 15. Alur kerja Git dan deploy otomatis

### 15.1 Sasaran
Setiap perubahan yang di-push ke `main` di GitHub otomatis membangun dan menayangkan ulang situs **https://basmallacenter.netlify.app**, tanpa langkah unggah manual.

### 15.2 Alur
1. `git pull` dari `main` sebelum mulai bekerja (menghindari tabrakan dengan perubahan tim lain).
2. Ubah isi (Markdown, JSON, kode), jalankan `npm test` dan `npm run build` di `web/` bila menyentuh kode.
3. `git add -A`, `git commit`, `git push origin main`.
4. Netlify menerima webhook GitHub, menjalankan `npm ci && npm test && npm run build` di `web/`, lalu menayangkan `web/dist`.
5. Bila uji atau build gagal, **deploy dibatalkan** dan versi lama tetap tayang. Log ada di dasbor Netlify, tab Deploys.

### 15.3 Konfigurasi (di repo)
- `netlify.toml`: `base = web`, perintah build, folder terbit `dist`, `NODE_VERSION = 22`.
- `web/public/_headers`: header keamanan (CSP ketat, HSTS, dsb.) ikut terbit ke `dist` dan dibaca Netlify.
- `web/astro.config.mjs`: `site = https://basmallacenter.netlify.app`.

### 15.4 Langkah satu kali di Netlify (dilakukan Pandu, perlu login)
1. Dasbor Netlify > Add new site > Import an existing project > GitHub > pilih `panduKedul/Basmallayayasan`.
2. Branch to deploy: `main`. Pengaturan build diambil dari `netlify.toml`.
3. Site configuration > Change site name: `yayasanbasmalla`.
4. Pastikan Build hooks/Auto publishing aktif (bawaan).

### 15.5 Aturan dan batas
- Hanya branch `main` yang terbit ke produksi. Bila memakai branch lain, Netlify membuat pratinjau (deploy preview) dan tidak menimpa situs utama.
- Jangan commit rahasia (kunci API, token). `.env` sudah di `.gitignore`.
- Isi fiqih baru wajib berstatus "draf" sampai ustadz meninjau; auto-deploy tidak menggantikan tinjauan.
- Pengujian visual (`web/scripts/uji-visual.mjs`) dijalankan manual lokal, belum ada di jalur deploy.
- Rencana: tambah GitHub Action untuk uji visual dan `npm audit` pada pull request.

### 15.6 Pemeriksaan setelah deploy
Buka beranda, `/materi/`, `/jadwal/`, `/kalkulator/`; hitung satu kasus contoh; cek header keamanan (`curl -I`) dan tampilan di HP 375 px.

## 16. Dua situs dari satu repositori

- `basmallawaris.netlify.app`: modul Ilmu Waris (mode `waris`, bawaan, tanpa variabel apa pun).
- `basmallacenter.netlify.app`: halaman induk yayasan dengan kartu modul (mode `induk`): variabel lingkungan `PUBLIC_MODUL=induk` di Site configuration > Environment variables.
- Kedua situs memakai repo `panduKedul/Basmallayayasan` branch `main` dan `netlify.toml` yang sama; satu push membangun keduanya.
- Mode induk hanya menerbitkan beranda (folder materi, jadwal, kalkulator, latihan dibuang saat build, lihat `web/astro.config.mjs`).
- Alamat modul diatur di `web/src/data/situs.ts`. Modul baru: tambah situs Netlify baru, kartu di `BerandaInduk.astro`.

### 16.1 Pembagian isi (2026-12-28)
- **Basmalla Center** (`basmallacenter.netlify.app`): beranda induk, **Jadwal** (kalender interaktif), langganan kalender, dan nanti akun/pembayaran.
- **Modul waris** (`basmallawaris.netlify.app`): materi, kalkulator, latihan. Menu "Jadwal" di sana menuju Basmalla Center.

### 16.2 Jadwal dan kalender
- Kalender bulanan memuat acara kajian dan **hari libur Indonesia**: libur nasional dan cuti bersama, termasuk hari besar agama (Islam, Kristen, Hindu, Buddha, Konghucu). Sumber tunggal: `web/src/data/libur.json`, disalin dari SKB 3 Menteri 2026 (No. 1497/2025, 2/2025, 5/2025) dan 2027 (No. 1205/2026, 3/2026, 2/2026), halaman Setneg. Tahun berikutnya: tambah baris setelah SKB terbit (biasanya September).
- Tombol **Tambah ke kalender** per acara: Google Calendar (formulir terisi), Apple Calendar (`webcal://`, membuka aplikasi Kalender di iPhone/Mac), Outlook web, dan unduh `.ics`. Ada juga **langganan semua jadwal** (`/jadwal/semua.ics`) yang ikut memperbarui kalender pengguna saat jadwal berubah.
- Hari besar Islam non-libur (awal Ramadan, Nuzulul Quran, dan lain-lain) belum dimuat karena tanggalnya menunggu sidang isbat Kemenag.

## 17. Rencana: login, pendaftaran, dan pembayaran (belum dibangun)

Tombol "Ikut kajian" saat ini membuka tautan pendaftaran eksternal bila ada, atau keterangan acara. Rencana berikutnya:

1. **Akun pengguna** (daftar, masuk, lupa kata sandi, masuk dengan Google).
2. **Pendaftaran acara di dalam situs**: pengguna masuk, klik "Ikut kajian", kuota dan daftar peserta tercatat; acara berbayar mengarah ke pembayaran.
3. **Pembayaran** lewat penyedia pembayaran Indonesia (misalnya Midtrans atau Xendit: QRIS, transfer, e-wallet). Situs tidak menyimpan data kartu; hanya status pesanan.
4. **Riwayat dan tiket**: halaman "Acara saya", tiket dengan kode, pengingat otomatis, dan acara yang diikuti masuk otomatis ke kalender pengguna.
5. **Panel pengurus** untuk mengelola jadwal, peserta, dan laporan pembayaran, menggantikan penyuntingan `jadwal.json`.

Konsekuensi teknis yang perlu diputuskan sebelum membangun:
- Situs sekarang statis tanpa server dan tanpa data pribadi (nilai jual: aman dan murah). Akun dan pembayaran butuh backend (opsi: Supabase atau Firebase untuk akun dan basis data, fungsi serverless Netlify untuk webhook pembayaran).
- Hanya Basmalla Center yang memegang akun dan pembayaran; situs modul cukup membaca status masuk dari domain utama (perlu keputusan cookie lintas subdomain atau domain khusus, karena `netlify.app` tidak berbagi cookie).
- Kewajiban data pribadi (UU PDP): kebijakan privasi, persetujuan, hak hapus data. Pengujian keamanan (Strix) wajib diulang karena permukaan serangan membesar.
- Disarankan memakai domain sendiri (misalnya `basmallacenter.id` dengan `waris.basmallacenter.id`) sebelum akun dan pembayaran, agar login berlaku di semua modul.

## 18. Revisi 2026-12-28 (jadwal, pendaftaran, footer, SEO)
- **Pendaftaran acara tanpa Google Form**: tiap acara punya halaman `/jadwal/daftar/<id>/` berformulir (nama, email, WhatsApp, kota, status, sumber info, pertanyaan, bukti pembayaran untuk acara berbayar, persetujuan data). Data masuk ke **Netlify Forms**, satu formulir per acara (`daftar-<id>`), diekspor admin sebagai CSV. Panduan: `docs/ADMIN-PENDAFTARAN.md`. Tombol **Daftar** selalu ada, baik gratis maupun berbayar; jenis acara: kajian, seminar, kelas; kolom `biaya` dan `kuota` di `jadwal.json`.
- **Banner acara**: kartu, popover kalender, dan halaman pendaftaran memuat banner 16:9; templat bawaan bermotif dipakai sampai foto tersedia. Skrip `npm run foto` mengubah foto di `web/foto-asli/` menjadi WebP.
- **Footer**: kontak person (nama, WhatsApp, email, alamat, jam layanan), ikon media sosial, navigasi, kebijakan privasi (draf), catatan. Isi di `web/src/data/kontak.ts`.
- **SEO**: canonical, Open Graph, Twitter Card, JSON-LD (Organization, WebSite), `sitemap.xml`, `robots.txt`, gambar pratinjau `og.png`; uji otomatis `npm run seo`. Halaman pendaftaran dan terima kasih ditandai noindex.
- Menu "Tambah ke kalender" tidak lagi menyediakan unduhan `.ics` (Google, Apple, Outlook saja); label "Contoh, ganti dengan jadwal resmi" dihapus.

## 19. Materi dan Latihan digabung (2026-12-28)
- Menu **Materi & Latihan** (`/materi/`) dengan dua tab: Materi dan Latihan soal (`/materi/latihan/`). `/latihan/` dialihkan ke alamat baru. Tiap bab punya tombol **Latihan soal bab ini** (`?bab=<id>`).
- **Bank soal 2.434 soal** (`web/public/data/soal.json`, dibuat oleh `npm run soal`), 10 jenis: bagian ahli waris, nominal rupiah, terhalang atau tidak, nama kasus khusus, aturan KHI (Pasal 177, 185, 193), aturan dasar, benar atau salah, harta yang dibagi, istilah, konsep. Jawaban soal hitungan dihasilkan mesin waris yang sama dengan kalkulator; soal konsep ditulis tangan dari materi dan wajib ditinjau ustadz.
- Sesi acak: pilih tingkat (mudah, sedang, sulit), topik, dan jumlah (10, 20, 30, tanpa batas). Soal diacak per sesi, urutan jawaban diacak, soal yang belum pernah dikerjakan didahulukan (riwayat hanya di peramban). Ringkasan akhir menampilkan skor, topik yang perlu diulang, dan soal yang salah.
- Menambah variasi: ubah generator `web/scripts/buat-soal.mjs` (benih acak tetap, hasilnya dapat diulang), lalu `npm run soal`.

## 20. Navbar dan halaman lembaga (2026-12-28, tolok ukur: pedulianak.org)
- **Navbar baru** (`web/src/components/Header.astro`, data di `web/src/data/menu.ts`): di layar lebar menu bergrup dengan submenu (hover, klik, papan ketik); di HP **hamburger membuka menu layar penuh** (akordeon, tutup dengan tombol atau Esc, halaman di belakang terkunci). Satu tombol ajakan menonjol (Center: **Daftar Kajian**; situs waris: **Hitung waris**).
- **Menu Basmalla Center:** Tentang Kami (kisah, visi dan misi, nilai, pengurus, mitra), Program, Publikasi, Ikut Terlibat (daftar kajian, relawan, kerja sama), Hubungi Kami. Halaman baru: `/tentang/`, `/program/`, `/publikasi/`, `/ikut-terlibat/`, `/kontak/`. Isi Tentang Kami adalah **draf** (visi dan misi berstatus usulan menunggu pengurus); bagian pengurus, mitra, dan tahun berdiri berstatus "Segera".
- **Formulir baru** (Netlify Forms): `relawan`, `kerja-sama`, `kontak`; data dan ekspor CSV seperti formulir pendaftaran acara.
- **Sakelar siap pakai, masih mati** (`web/src/data/fitur.ts`): `donasi` (menu Donasi, infaq, wakaf plus ajakan di header) dan `masuk` (Masuk ke akun). Mengaktifkannya baru berguna setelah halaman `/donasi/` dan sistem akun/pembayaran dibangun (bagian 17).
- Tidak ditiru dari Peduli Anak karena tidak ada isinya: sponsor anak, laporan keuangan, perlindungan anak, kampanye. Donasi, infaq, dan wakaf: Pandu menyatakan kemungkinan besar akan ada (2026-12-28); sakelar tetap mati sampai halaman donasi dan pembayaran siap.
