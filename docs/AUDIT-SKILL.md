# Audit skill dan plugin (2026-12-28)

Tujuan: memastikan skill/plugin yang sudah ada di PC dan yang akan dipasang tidak mengandung backdoor.

## Batas audit ini

Ini **pemindaian pola dan tinjauan statis**, bukan pembacaan baris demi baris seluruh kode. Hasil "bersih" artinya tidak ditemukan pola berbahaya yang umum, bukan jaminan mutlak. Plugin besar (claude-mem, caveman) memuat ratusan berkas dan hanya diperiksa lewat pola.

## 1. Plugin yang sudah terpasang di PC

Sumber daftar: `C:\Users\pandu\.claude\plugins\installed_plugins.json`. Folder `~/.claude/skills` hanya berisi `synced` dan `.trash`; tidak ada skill lepas.

| Plugin | Versi | Dipasang | Hasil |
|---|---|---|---|
| claude-mem (thedotmack) | 15.3.0 | 2026-10-16 | Tidak ditemukan pola berbahaya. Hit `curl \| sh` hanya pesan petunjuk pemasangan `uv` dari `astral.sh` di `worker-service.cjs:554`. Hook memanggil skrip miliknya sendiri. |
| superpowers | 7.0.1 | 2026-10-27 | Hook `session-start` memanggil `hooks/run-hook.cmd` miliknya sendiri. Bersih. |
| caveman | 4.0.1 | 2026-10-27 | Hit `curl \| bash` hanya di dokumen/pemasang dengan URL `raw.githubusercontent.com/JuliusBrussee/caveman/v4.0.1` yang terkunci ke versi. Bersih. |
| document-skills, example-skills (anthropic-agent-skills) | dbd4588f9e10 | 2026-10-27 | Satu hit: teks petunjuk `curl \| sh` di `claude-api/shared/managed-agents-onboarding-from-url.md`. Itu dokumen, bukan perintah yang dijalankan. |
| elements-of-style | 1.0.0 | 2026-10-27 | Tidak ada hook, tidak ada pola berbahaya. |
| double-shot-latte | 1.2.0 | 2026-10-27 | Hook `claude-judge-continuation` lewat `run-hook.cmd` miliknya sendiri. Tidak ada pola berbahaya. |

Pola yang dicari: `Invoke-Expression`, `iex (`, `FromBase64String`, `base64 -d`, `powershell -enc`, `certutil -urlcache`, `bitsadmin`, `curl|sh`, `wget|sh`, `Invoke-WebRequest`, `nc -e`, `/dev/tcp/`, `reverse shell`. Semua perintah di setiap `hooks.json` juga dibaca satu per satu.

**Kesimpulan:** tidak ada tanda backdoor pada skill/plugin yang terpasang.

**Saran:** claude-mem punya hook di banyak peristiwa dan menjalankan layanan latar (worker). Itu perilaku yang wajar untuk fungsinya, tetapi artinya ia melihat isi sesi Anda. Pastikan Anda memang menghendakinya.

## 2. UI UX Pro Max (nextlevelbuilder/ui-ux-pro-max-skill)

- Commit yang diperiksa: `336a501bafa5d34c3d91f39b45d35636d410252b` (2026-12-28). Lisensi MIT.
- Repo besar: memuat juga skill `brand`, `design`, `design-system`, `slides`. **Hanya `ui-ux-pro-max` yang dipasang**, di level proyek: `Yayasan Basmalla/.claude/skills/ui-ux-pro-max` (folder `tests` dibuang).
- Skrip inti (`core.py`, `design_system.py`, `search.py`, `preview.py`, `reasoning_contract.py`, `validate_data.py`): hanya membaca CSV lokal. Tidak ada `subprocess`, `socket`, `requests`, `eval`, atau `exec`. `reasoning_contract.py` menyatakan tata bahasanya "tertutup dan tidak dapat dieksekusi". `preview.py` hanya menulis HTML yang menautkan Google Fonts. Satu-satunya URL luar di skrip adalah daftar putih `fonts.googleapis.com` dan `fonts.gstatic.com` untuk tampilan pratinjau.
- Skill lain di repo (`brand`, `design`, `design-system`) memakai `subprocess` dan `urllib`, dan `design/logo/generate.py` memanggil API gambar. **Tidak dipasang** karena tidak diperlukan.
- **Kesimpulan:** skill inti aman untuk dipakai. Hasil rekomendasinya generik (gaya Claymorphism indigo untuk anak) dan **tidak dipakai** untuk warna situs; yang dipakai hanya daftar periksa aksesibilitas.

## 3. Strix (usestrix/strix)

- Commit yang diperiksa: `1435efc26a73d0fcf7f8f2e572c610980716d71d` (2026-12-24). Paket `strix-agent` 1.8.1, lisensi Apache-2.0. Nama paket di `pyproject.toml` sama dengan nama di PyPI.
- Banyak repo bernama "strix" di GitHub adalah fork/salinan. **Pakai hanya `usestrix/strix`.**
- Temuan:
  - **Telemetri aktif secara bawaan** (`STRIX_TELEMETRY`, memakai PostHog). Matikan dengan `STRIX_TELEMETRY=0` sebelum dijalankan.
  - Ada fitur cloud ke `app.strix.ai`, tidak wajib dipakai.
  - Memanggil penyedia LLM (OpenAI/LiteLLM/dll) dengan kunci API Anda. Isi situs yang diuji dan hasil temuan dikirim ke penyedia itu.
  - Menjalankan alat serangan di dalam kontainer Docker. Tidak ditemukan pola backdoor pada tinjauan singkat.
- **Jangan** memasang lewat `curl -sSL https://strix.ai/install | bash` (README menyarankannya). Pasang lewat `pipx install strix-agent` dari PyPI, lalu `pipx inject`/versi terkunci bila perlu.
- **Hanya uji website sendiri** (`localhost` atau domain milik yayasan). Menguji situs milik orang lain tanpa izin melanggar hukum.

## 4. Praktik untuk skill dari GitHub di masa depan

1. Kloning ke folder terpisah, jangan langsung dipasang.
2. Cari `subprocess`, `socket`, `requests/urllib`, `eval/exec`, `base64`, akses `~/.ssh`, `~/.aws`, `process.env`, webhook, dan unduhan lalu eksekusi.
3. Baca `SKILL.md` untuk perintah yang menyuruh agen menjalankan sesuatu atau mengirim data keluar.
4. Catat hash commit.
5. Pasang di level proyek, bukan global, dan hanya bagian yang dipakai.
