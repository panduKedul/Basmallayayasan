// Tanya jawab kejadian umum. Jawaban singkat; rujukan lengkap ada di bab yang ditautkan.
// STATUS: draf, wajib ditinjau ustadz sebelum tayang.
export interface Qna {
  q: string;
  a: string[];
  bab?: { slug: string; judul: string };
}

export const qna: Qna[] = [
  {
    q: 'Suami meninggal, ahli warisnya istri, satu anak laki-laki, dan satu anak perempuan. Siapa mendapat berapa?',
    a: [
      'Istri mendapat 1/8 karena ada anak (QS An-Nisa 12). Sisanya 7/8 dibagi kepada anak dengan perbandingan laki-laki 2 : perempuan 1 (QS An-Nisa 11).',
      'Anak laki-laki: 7/8 × 2/3 = 7/12. Anak perempuan: 7/8 × 1/3 = 7/24. Jumlahnya 3/24 + 14/24 + 7/24 = 1.',
    ],
    bab: { slug: 'bagian-pasti-furudh', judul: 'Bagian pasti (furudh)' },
  },
  {
    q: 'Mengapa anak laki-laki mendapat dua kali bagian anak perempuan?',
    a: [
      'Ketentuannya langsung dari Allah dalam QS An-Nisa 11: "bagian seorang anak laki-laki sama dengan bagian dua orang anak perempuan".',
      'Para ulama menjelaskan hikmahnya antara lain karena laki-laki menanggung nafkah keluarga dan mahar, sedangkan harta perempuan menjadi miliknya sepenuhnya. Perbandingan 2 : 1 juga tidak berlaku untuk semua ahli waris. Ibu dan ayah masing-masing 1/6 bila ada anak, dan saudara seibu laki-laki dan perempuan mendapat sama.',
    ],
    bab: { slug: 'ashabah', judul: 'Ashabah' },
  },
  {
    q: 'Apakah harta bersama suami istri langsung dibagi sebagai warisan?',
    a: [
      'Tidak seluruhnya. Hak pasangan yang masih hidup atas harta bersama dipisahkan lebih dulu, baru sisa milik almarhum yang menjadi warisan. Di Indonesia, Kompilasi Hukum Islam (Pasal 96 dan 97) mengatur bagian pasangan atas harta bersama; angka dan syaratnya perlu dicek pada teks resmi atau ke Pengadilan Agama.',
      'Di Kalkulator ada kolom "persen harta bersama" untuk memisahkan bagian ini sebelum warisan dihitung.',
    ],
    bab: { slug: 'hak-atas-harta-sebelum-dibagi', judul: 'Hak atas harta sebelum dibagi' },
  },
  {
    q: 'Ada hutang dan biaya pemakaman. Mana yang didahulukan?',
    a: [
      'Urutannya: biaya perawatan jenazah, pelunasan hutang, wasiat (paling banyak 1/3), baru sisanya dibagi sebagai warisan. Para ulama sepakat hutang didahulukan atas wasiat.',
    ],
    bab: { slug: 'hak-atas-harta-sebelum-dibagi', judul: 'Hak atas harta sebelum dibagi' },
  },
  {
    q: 'Wasiat boleh berapa banyak, dan boleh untuk ahli waris?',
    a: [
      'Paling banyak 1/3 dari harta setelah biaya jenazah dan hutang (hadits Sa\'d bin Abi Waqqash, riwayat Bukhari dan Muslim). Kelebihan di atas 1/3 perlu persetujuan seluruh ahli waris.',
      'Wasiat untuk ahli waris pada dasarnya tidak berlaku kecuali disetujui ahli waris lainnya.',
    ],
    bab: { slug: 'hak-atas-harta-sebelum-dibagi', judul: 'Hak atas harta sebelum dibagi' },
  },
  {
    q: 'Apakah anak angkat mendapat warisan?',
    a: [
      'Menurut fiqh, anak angkat bukan ahli waris karena tidak ada hubungan nasab. Ia bisa menerima hibah atau wasiat. Kompilasi Hukum Islam Pasal 209 memberi wasiat wajibah kepada anak angkat dan orang tua angkat, paling banyak 1/3 harta.',
    ],
    bab: { slug: 'waris-di-indonesia-khi', judul: 'Waris di Indonesia dan KHI' },
  },
  {
    q: 'Bagaimana dengan anak di luar nikah?',
    a: [
      'Dalam fiqh, nasab anak di luar nikah hanya kepada ibunya, sehingga ia saling mewarisi dengan ibu dan keluarga ibu, tetapi tidak dengan ayah biologisnya. Ada putusan Mahkamah Konstitusi dan fatwa MUI yang membahas hak anak terhadap ayah biologis. Untuk kasus nyata, konsultasikan ke ulama atau Pengadilan Agama.',
    ],
    bab: { slug: 'waris-di-indonesia-khi', judul: 'Waris di Indonesia dan KHI' },
  },
  {
    q: 'Apakah ahli waris yang berbeda agama tetap mewarisi?',
    a: [
      'Tidak. Muslim tidak mewarisi dari non-Muslim, dan sebaliknya (hadits Usamah bin Zaid, riwayat Bukhari dan Muslim). Kompilasi Hukum Islam Pasal 171 juga mensyaratkan ahli waris beragama Islam. Kerabat non-Muslim bisa menerima hibah, atau wasiat bila diberikan.',
    ],
    bab: { slug: 'penghalang-waris', judul: 'Penghalang waris' },
  },
  {
    q: 'Pewaris hanya punya anak perempuan. Apakah saudara laki-lakinya ikut mendapat bagian?',
    a: [
      'Bisa. Satu anak perempuan mendapat 1/2. Sisanya diberikan kepada ashabah terdekat, misalnya ayah atau saudara laki-laki. Bila tidak ada ashabah sama sekali, aturannya bergantung pada pilihan: Syafi\'i klasik menyerahkan sisa ke Baitul Mal, sedangkan KHI mengembalikan sisa kepada anak (radd).',
    ],
    bab: { slug: 'aul-dan-radd', judul: "'Aul dan Radd" },
  },
  {
    q: 'Anak yang meninggal lebih dulu dari pewaris, apakah cucunya mendapat warisan?',
    a: [
      'Menurut fiqh Syafi\'i, cucu laki-laki dari anak laki-laki bisa mewarisi bila tidak ada anak laki-laki. Cucu dari anak perempuan termasuk dzawil arham dan pada dasarnya tidak mewarisi. Kompilasi Hukum Islam Pasal 185 menetapkan ahli waris pengganti, sehingga cucu bisa menggantikan orang tuanya yang sudah wafat dengan bagian paling banyak sebesar bagian orang tuanya.',
      'Kalkulator ini belum menghitung ahli waris pengganti KHI Pasal 185.',
    ],
    bab: { slug: 'dzawil-arham-dan-kasus-khusus', judul: 'Dzawil arham dan kasus khusus' },
  },
  {
    q: 'Boleh membagi warisan secara damai, tidak persis sesuai faraidh?',
    a: [
      'Boleh bila seluruh ahli waris sudah tahu bagian masing-masing menurut faraidh, lalu sepakat dengan sukarela membaginya berbeda (disebut takharuj atau perdamaian). Hitung faraidh dulu agar kesepakatannya jelas dasarnya.',
    ],
    bab: { slug: 'dzawil-arham-dan-kasus-khusus', judul: 'Dzawil arham dan kasus khusus' },
  },
  {
    q: 'Kapan warisan sebaiknya dibagi? Boleh ditunda?',
    a: [
      'Sebaiknya segera setelah jenazah diurus dan hutang dibayar, agar hak ahli waris tidak tertahan. Boleh ditunda bila semua ahli waris sepakat dan harta dijaga amanah. Penundaan yang merugikan sebagian ahli waris tidak dibenarkan.',
    ],
    bab: { slug: 'hak-atas-harta-sebelum-dibagi', judul: 'Hak atas harta sebelum dibagi' },
  },
];
