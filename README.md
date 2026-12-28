# Yayasan Basmalla: modul Ilmu Waris

Website pembelajaran fiqih. Modul pertama: waris (faraidh).

- `docs/PRD-Yayasan-Basmalla-Waris-v0.2.md`: kebutuhan produk
- `docs/CATATAN-SUMBER.md`: asal isi dan apa yang belum diverifikasi
- `docs/AUDIT-SKILL.md`: audit skill dan plugin
- `docs/UJI-KEAMANAN.md`: uji keamanan dan cara menjalankan Strix
- `web/`: kode situs (Astro, TypeScript)

## Menjalankan

```
cd web
npm install
npm run dev        # pengembangan di http://localhost:4321
npm test           # uji mesin kalkulator
npm run build      # hasil ke web/dist
```

## Mengubah isi

| Yang diubah | Berkas |
|---|---|
| Materi (14 bab) | `web/src/content/materi/*.md` |
| Tanya jawab Beranda | `web/src/data/qna.ts` |
| Jadwal kajian | `web/src/data/jadwal.json` (hapus `"contoh": true` pada data nyata) |
| Ayat | `web/src/data/ayat.json` |
| Aturan hitung | `web/src/lib/waris/engine.ts` (ubah selalu bersama `engine.test.ts`) |
| Warna | variabel di awal `web/src/styles/global.css` |
