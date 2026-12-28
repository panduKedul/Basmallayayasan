// Istilah waris dengan penjelasan sederhana untuk pemula. `cari` dicocokkan pada teks hasil kalkulator.
export interface Istilah {
  nama: string;
  cari: RegExp;
  arti: string;
}

export const istilah: Istilah[] = [
  { nama: 'Furudh (bagian pasti)', cari: /furudh/i, arti: "Bagian yang angkanya sudah ditetapkan Al-Qur'an, misalnya 1/2, 1/4, 1/8, 2/3, 1/3, atau 1/6." },
  { nama: 'Ashabah (penerima sisa)', cari: /ashabah/i, arti: 'Ahli waris yang menerima sisa harta setelah bagian pasti dibagikan. Bila tidak ada sisa, ia tidak mendapat apa-apa.' },
  { nama: 'Hijab / terhalang', cari: /terhalang|hijab/i, arti: 'Seorang ahli waris tidak mendapat bagian karena ada ahli waris lain yang lebih dekat dengan almarhum.' },
  { nama: "'Aul", cari: /'aul/i, arti: 'Bila jumlah semua bagian pasti lebih dari 1 (harta tidak cukup), setiap bagian dikurangi sama rata supaya pas.' },
  { nama: 'Radd', cari: /radd/i, arti: 'Bila bagian pasti kurang dari 1 dan tidak ada penerima sisa, kelebihan harta dikembalikan kepada ahli waris (kecuali suami/istri pada aturan KHI).' },
  { nama: 'Baitul Mal', cari: /baitul ?mal/i, arti: "Kas umat. Menurut Syafi'i klasik, sisa harta yang tidak ada penerimanya diserahkan ke sini." },
  { nama: 'Gharrawain', cari: /gharrawain/i, arti: 'Kasus khusus: hanya ada pasangan, ayah, dan ibu. Ibu mendapat 1/3 dari sisa setelah bagian pasangan.' },
  { nama: 'Akdariyah', cari: /akdariyah/i, arti: 'Kasus khusus yang rumit: suami, ibu, kakek, dan satu saudari kandung/seayah.' },
  { nama: 'Musyarrakah', cari: /musyarrakah|himariyah/i, arti: 'Kasus khusus: saudara kandung laki-laki ikut berbagi 1/3 bersama saudara seibu karena bagian pasti sudah habis.' },
  { nama: 'Muqasamah', cari: /muqasamah/i, arti: 'Kakek berbagi dengan saudara seperti salah satu saudara laki-laki.' },
  { nama: "Mu'addah", cari: /mu'addah/i, arti: 'Saudara seayah ikut dihitung supaya bagian kakek menyesuaikan, walau bagian mereka akhirnya diambil saudara kandung.' },
  { nama: 'Ahli waris pengganti', cari: /pengganti|pasal 185/i, arti: 'Aturan KHI: cucu menggantikan orang tuanya yang wafat lebih dulu, dengan bagian sebesar bagian orang tuanya.' },
  { nama: 'Wasiat wajibah', cari: /wajibah/i, arti: 'Wasiat yang ditetapkan hukum (KHI Pasal 209) untuk anak atau orang tua angkat, paling banyak 1/3 harta.' },
  { nama: 'Dzawil arham', cari: /dzawil arham/i, arti: 'Kerabat jauh yang bukan penerima bagian pasti maupun sisa, misalnya cucu dari anak perempuan menurut fiqh klasik.' },
];
