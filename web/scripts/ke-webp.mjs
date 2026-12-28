// Mengubah foto asli (JPG, PNG, dll.) menjadi WebP yang ringan.
//   foto-asli/banner/*  -> public/foto/<nama>.webp   dipotong 16:9, 1200x675 (banner acara)
//   foto-asli/umum/*    -> public/foto/<nama>.webp   diperkecil, lebar maksimal 1600 px
// Pemakaian: npm run foto            (hanya berkas baru atau yang berubah)
//            npm run foto -- --semua (paksa ulang semua)
import sharp from 'sharp';
import { readdirSync, statSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, parse } from 'node:path';

const akar = fileURLToPath(new URL('..', import.meta.url));
const keluar = join(akar, 'public', 'foto');
const paksa = process.argv.includes('--semua');
const ekstensi = new Set(['.jpg', '.jpeg', '.png', '.tif', '.tiff', '.gif', '.avif', '.webp']);
mkdirSync(keluar, { recursive: true });

const jenis = [
  { folder: 'banner', ubah: (s) => s.resize(1200, 675, { fit: 'cover', position: 'attention' }), kualitas: 80 },
  { folder: 'umum', ubah: (s) => s.resize({ width: 1600, withoutEnlargement: true }), kualitas: 80 },
];

let diproses = 0;
let hemat = 0;
for (const j of jenis) {
  const dir = join(akar, 'foto-asli', j.folder);
  if (!existsSync(dir)) continue;
  for (const f of readdirSync(dir)) {
    const { name, ext } = parse(f);
    if (!ekstensi.has(ext.toLowerCase())) continue;
    const sumber = join(dir, f);
    const tujuan = join(keluar, `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.webp`);
    if (!paksa && existsSync(tujuan) && statSync(tujuan).mtimeMs >= statSync(sumber).mtimeMs) continue;
    // .rotate() mengikuti orientasi EXIF dari kamera ponsel; metadata lokasi dibuang demi privasi.
    const info = await j.ubah(sharp(sumber).rotate()).webp({ quality: j.kualitas, effort: 5 }).toFile(tujuan);
    const asal = statSync(sumber).size;
    hemat += asal - info.size;
    diproses++;
    console.log(`${j.folder}/${f}  ${(asal / 1024).toFixed(0)} KB -> /foto/${parse(tujuan).base}  ${(info.size / 1024).toFixed(0)} KB`);
  }
}
console.log(diproses ? `${diproses} foto diubah, hemat ${(hemat / 1024).toFixed(0)} KB.` : 'Tidak ada foto baru.');
