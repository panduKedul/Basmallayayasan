// Mesin hitung waris (faraidh), mazhab Syafi'i dengan pembanding KHI.
// Semua hitungan memakai pecahan eksak. Kasus di luar cakupan ditolak, bukan ditebak.
import { Frac, lcm } from './fraction';

export type HeirKey =
  | 'suami' | 'istri'
  | 'anakL' | 'anakP' | 'cucuL' | 'cucuP' | 'cucuLdariP' | 'cucuPdariP'
  | 'ayah' | 'ibu' | 'kakek' | 'nenekIbu' | 'nenekAyah'
  | 'saudaraL' | 'saudaraP' | 'seayahL' | 'seayahP' | 'seibuL' | 'seibuP'
  | 'keponakanL' | 'keponakanSeayahL'
  | 'pamanKandung' | 'pamanSeayah' | 'sepupuKandung' | 'sepupuSeayah';

export const HEIR_KEYS: HeirKey[] = [
  'suami', 'istri', 'anakL', 'anakP', 'cucuL', 'cucuP', 'cucuLdariP', 'cucuPdariP', 'ayah', 'ibu', 'kakek', 'nenekIbu', 'nenekAyah',
  'saudaraL', 'saudaraP', 'seayahL', 'seayahP', 'seibuL', 'seibuP',
  'keponakanL', 'keponakanSeayahL', 'pamanKandung', 'pamanSeayah', 'sepupuKandung', 'sepupuSeayah',
];

export const LABEL: Record<HeirKey, string> = {
  suami: 'Suami',
  istri: 'Istri',
  anakL: 'Anak laki-laki',
  anakP: 'Anak perempuan',
  cucuL: 'Cucu laki-laki (dari anak laki-laki)',
  cucuP: 'Cucu perempuan (dari anak laki-laki)',
  cucuLdariP: 'Cucu laki-laki (dari anak perempuan)',
  cucuPdariP: 'Cucu perempuan (dari anak perempuan)',
  ayah: 'Ayah',
  ibu: 'Ibu',
  kakek: 'Kakek (ayah dari ayah)',
  nenekIbu: 'Nenek (ibu dari ibu)',
  nenekAyah: 'Nenek (ibu dari ayah)',
  saudaraL: 'Saudara laki-laki kandung',
  saudaraP: 'Saudara perempuan kandung',
  seayahL: 'Saudara laki-laki seayah',
  seayahP: 'Saudara perempuan seayah',
  seibuL: 'Saudara laki-laki seibu',
  seibuP: 'Saudara perempuan seibu',
  keponakanL: 'Keponakan laki-laki (anak saudara kandung)',
  keponakanSeayahL: 'Keponakan laki-laki (anak saudara seayah)',
  pamanKandung: 'Paman kandung (saudara kandung ayah)',
  pamanSeayah: 'Paman seayah (saudara seayah ayah)',
  sepupuKandung: 'Sepupu laki-laki (anak paman kandung)',
  sepupuSeayah: 'Sepupu laki-laki (anak paman seayah)',
};

export type Aturan = 'syafii-klasik' | 'syafii-khi';

export interface Input {
  harta: number;
  hutang: number;
  biayaJenazah: number;
  wasiat: number;
  /** Wasiat wajibah untuk anak/orang tua angkat (KHI Pasal 209); hanya dihitung pada aturan KHI. */
  wasiatWajibah?: number;
  /** Persen harta bersama yang menjadi hak pasangan yang masih hidup (0-100). */
  persenHartaBersama: number;
  ahli: Partial<Record<HeirKey, number>>;
  aturan: Aturan;
}

export interface Row {
  key: HeirKey | 'baitulmal';
  label: string;
  count: number;
  /** Bagian total kelompok ini, pecahan dari warisan. */
  share: Frac;
  perPerson: Frac;
  basis: string;
  note?: string;
  amount: bigint;
  amountPerPerson: bigint;
}

export interface Breakdown {
  totalHarta: bigint;
  hakPasangan: bigint;
  biayaJenazah: bigint;
  hutang: bigint;
  wasiatDipakai: bigint;
  wasiatDitolak: bigint;
  warisan: bigint;
}

export type Result =
  | { ok: false; errors: string[] }
  | { ok: true; rows: Row[]; blocked: { key: HeirKey; label: string; reason: string }[]; steps: string[]; warnings: string[]; breakdown: Breakdown; kasus: string[] };

const MAX_COUNT: Partial<Record<HeirKey, number>> = {
  suami: 1, istri: 4, ayah: 1, ibu: 1, kakek: 1, nenekIbu: 1, nenekAyah: 1,
};
const MAX_DEFAULT = 50;
const MAX_MONEY = 1_000_000_000_000_000; // 1 kuadriliun, jauh di bawah batas bilangan aman

const F = (n: number, d = 1) => Frac.of(n, d);
const HALF = F(1, 2), QUARTER = F(1, 4), EIGHTH = F(1, 8), THIRD = F(1, 3), TWO_THIRD = F(2, 3), SIXTH = F(1, 6);

function validate(input: Input): string[] {
  const e: string[] = [];
  const money: [string, number][] = [
    ['Harta', input.harta], ['Hutang', input.hutang], ['Biaya jenazah', input.biayaJenazah], ['Wasiat', input.wasiat], ['Wasiat wajibah', input.wasiatWajibah ?? 0],
  ];
  for (const [name, v] of money) {
    if (!Number.isFinite(v) || !Number.isInteger(v) || v < 0 || v > MAX_MONEY) {
      e.push(`${name} harus bilangan bulat rupiah antara 0 dan ${MAX_MONEY.toLocaleString('id-ID')}.`);
    }
  }
  if (!Number.isFinite(input.persenHartaBersama) || input.persenHartaBersama < 0 || input.persenHartaBersama > 100) {
    e.push('Persen harta bersama harus antara 0 dan 100.');
  }
  for (const k of HEIR_KEYS) {
    const v = input.ahli[k] ?? 0;
    const max = MAX_COUNT[k] ?? MAX_DEFAULT;
    if (!Number.isInteger(v) || v < 0 || v > max) e.push(`Jumlah "${LABEL[k]}" harus bilangan bulat 0 sampai ${max}.`);
  }
  if ((input.ahli.suami ?? 0) > 0 && (input.ahli.istri ?? 0) > 0) {
    e.push('Suami dan istri tidak bisa sekaligus menjadi ahli waris dari satu pewaris.');
  }
  if (input.aturan !== 'syafii-klasik' && input.aturan !== 'syafii-khi') e.push('Aturan tidak dikenal.');
  return e;
}

export function hitungWaris(input: Input): Result {
  const errors = validate(input);
  if (errors.length) return { ok: false, errors };

  const cucuAny = (['cucuL', 'cucuP', 'cucuLdariP', 'cucuPdariP'] as HeirKey[]).some((k) => (input.ahli[k] ?? 0) > 0);
  if (input.aturan === 'syafii-khi' && cucuAny) return hitungPengganti(input);

  const n = (k: HeirKey): number => input.ahli[k] ?? 0;
  const steps: string[] = [];
  const warnings: string[] = [];
  const kasus: string[] = [];

  // ---------- Harta yang dibagi ----------
  const totalHarta = BigInt(input.harta);
  const adaPasangan = n('suami') + n('istri') > 0;
  let hakPasangan = 0n;
  if (adaPasangan && input.persenHartaBersama > 0) {
    hakPasangan = (totalHarta * BigInt(Math.round(input.persenHartaBersama * 100))) / 10000n;
  }
  let sisa = totalHarta - hakPasangan;
  const biaya = BigInt(input.biayaJenazah) > sisa ? sisa : BigInt(input.biayaJenazah);
  sisa -= biaya;
  const hutang = BigInt(input.hutang) > sisa ? sisa : BigInt(input.hutang);
  sisa -= hutang;
  const batasWasiat = sisa / 3n;
  const wajibahAktif = input.aturan === 'syafii-khi' && (input.wasiatWajibah ?? 0) > 0;
  const wasiatDiminta = BigInt(input.wasiat) + (wajibahAktif ? BigInt(input.wasiatWajibah ?? 0) : 0n);
  const wasiatDipakai = wasiatDiminta > batasWasiat ? batasWasiat : wasiatDiminta;
  const wasiatDitolak = wasiatDiminta - wasiatDipakai;
  const warisan = sisa - wasiatDipakai;

  if (BigInt(input.biayaJenazah) > totalHarta - hakPasangan) warnings.push('Biaya jenazah lebih besar dari harta pewaris; dibatasi sebesar harta yang ada.');
  if (BigInt(input.hutang) > totalHarta - hakPasangan - biaya) warnings.push('Hutang lebih besar dari harta yang tersisa; dibatasi sebesar harta yang ada. Sisa hutang menjadi urusan ahli waris dan pemberi hutang.');
  if (wasiatDitolak > 0n) warnings.push('Wasiat melebihi 1/3 dan dibatasi 1/3 dari harta setelah biaya jenazah dan hutang. Kelebihannya perlu persetujuan seluruh ahli waris.');
  if ((input.wasiatWajibah ?? 0) > 0 && !wajibahAktif) warnings.push("Wasiat wajibah (KHI Pasal 209) tidak dihitung pada aturan Syafi'i klasik; pilih aturan KHI.");
  if (wajibahAktif) warnings.push('Wasiat wajibah (Pasal 209) dihitung bersama wasiat biasa dengan batas total 1/3. Penetapan wasiat wajibah sebenarnya oleh Pengadilan Agama; angka di sini hanya simulasi.');
  if (input.wasiat > 0) warnings.push('Wasiat untuk ahli waris tidak berlaku kecuali disetujui ahli waris lain. Kalkulator ini menganggap wasiat untuk bukan ahli waris.');
  if (warisan <= 0n) return { ok: false, errors: ['Harta bersih untuk dibagi tidak positif setelah dikurangi hak pasangan, biaya jenazah, hutang, dan wasiat.'] };

  steps.push(
    `Harta awal Rp${totalHarta.toLocaleString('id-ID')}` +
      (hakPasangan > 0n ? `, dikurangi hak pasangan dari harta bersama Rp${hakPasangan.toLocaleString('id-ID')}` : '') +
      `, dikurangi biaya jenazah Rp${biaya.toLocaleString('id-ID')}, hutang Rp${hutang.toLocaleString('id-ID')}, dan wasiat Rp${wasiatDipakai.toLocaleString('id-ID')}. Harta yang dibagi: Rp${warisan.toLocaleString('id-ID')}.`,
  );

  // ---------- Penghalang (hijab) ----------
  const blocked = new Map<HeirKey, string>();
  const block = (k: HeirKey, why: string) => {
    if (n(k) > 0 && !blocked.has(k)) blocked.set(k, why);
  };
  const isBlocked = (k: HeirKey) => blocked.has(k);

  const desc = n('anakL') + n('anakP') + n('cucuL') + n('cucuP') > 0;
  const maleDesc = n('anakL') > 0 || n('cucuL') > 0;
  const femDesc = n('anakP') > 0 || (n('cucuP') > 0 && n('anakL') === 0);
  const siblingsAll = n('saudaraL') + n('saudaraP') + n('seayahL') + n('seayahP') + n('seibuL') + n('seibuP');

  block('cucuLdariP', "bukan ahli waris menurut Syafi'i klasik (dzawil arham); pilih aturan KHI untuk ahli waris pengganti");
  block('cucuPdariP', "bukan ahli waris menurut Syafi'i klasik (dzawil arham); pilih aturan KHI untuk ahli waris pengganti");
  if (n('anakL') > 0) {
    block('cucuL', 'terhalang anak laki-laki');
    block('cucuP', 'terhalang anak laki-laki');
  } else if (n('cucuP') > 0 && n('anakP') >= 2 && n('cucuL') === 0) {
    block('cucuP', 'terhalang dua anak perempuan atau lebih (bagian 2/3 sudah penuh)');
  }
  if (n('ayah') > 0) {
    block('kakek', 'terhalang ayah');
    block('nenekAyah', 'terhalang ayah');
  }
  if (n('ibu') > 0) {
    block('nenekIbu', 'terhalang ibu');
    block('nenekAyah', 'terhalang ibu');
  }

  // Kakek bersama saudara (metode Zaid bin Tsabit): berlaku bila tidak ada ayah dan ada saudara kandung/seayah yang tidak terhalang keturunan laki-laki.
  const sdrLiveFull = !maleDesc && n('ayah') === 0 ? n('saudaraL') + n('saudaraP') : 0;
  const sdrLivePat = !maleDesc && n('ayah') === 0 ? n('seayahL') + n('seayahP') : 0;
  const kakekMode = n('kakek') > 0 && n('ayah') === 0 && sdrLiveFull + sdrLivePat > 0;

  if (maleDesc || n('ayah') > 0) {
    const why = maleDesc ? 'terhalang keturunan laki-laki' : 'terhalang ayah';
    for (const k of ['saudaraL', 'saudaraP', 'seayahL', 'seayahP'] as HeirKey[]) block(k, why);
  } else if (!kakekMode) {
    if (n('saudaraL') > 0) {
      block('seayahL', 'terhalang saudara laki-laki kandung');
      block('seayahP', 'terhalang saudara laki-laki kandung');
    } else if (n('saudaraP') > 0 && femDesc) {
      block('seayahL', 'terhalang saudara perempuan kandung yang menjadi ashabah bersama anak/cucu perempuan');
      block('seayahP', 'terhalang saudara perempuan kandung yang menjadi ashabah bersama anak/cucu perempuan');
    } else if (n('saudaraP') >= 2 && n('seayahL') === 0) {
      block('seayahP', 'terhalang dua saudara perempuan kandung atau lebih (bagian 2/3 sudah penuh)');
    }
  }
  if (desc || n('ayah') > 0 || n('kakek') > 0) {
    const why = desc ? 'terhalang keturunan' : n('ayah') > 0 ? 'terhalang ayah' : 'terhalang kakek';
    block('seibuL', why);
    block('seibuP', why);
  }

  // ---------- Bagian pasti (furudh) ----------
  const share = new Map<HeirKey, Frac>();
  const basis = new Map<HeirKey, string>();
  const note = new Map<HeirKey, string>();
  const give = (k: HeirKey, f: Frac, b: string) => {
    share.set(k, f);
    basis.set(k, b);
  };
  const live = (k: HeirKey) => n(k) > 0 && !isBlocked(k);

  let spouseShare = Frac.ZERO;
  if (n('suami') > 0) {
    spouseShare = desc ? QUARTER : HALF;
    give('suami', spouseShare, desc ? 'Furudh 1/4 (ada keturunan)' : 'Furudh 1/2 (tidak ada keturunan)');
  }
  if (n('istri') > 0) {
    spouseShare = desc ? EIGHTH : QUARTER;
    give('istri', spouseShare, desc ? 'Furudh 1/8 (ada keturunan), dibagi rata' : 'Furudh 1/4 (tidak ada keturunan), dibagi rata');
  }

  // Ibu
  if (n('ibu') > 0) {
    if (desc || siblingsAll >= 2) {
      give('ibu', SIXTH, desc ? 'Furudh 1/6 (ada keturunan)' : 'Furudh 1/6 (ada dua saudara atau lebih)');
    } else if (n('ayah') > 0 && adaPasangan) {
      const f = Frac.ONE.sub(spouseShare).div(F(3));
      give('ibu', f, 'Furudh 1/3 dari sisa setelah bagian pasangan (gharrawain)');
      kasus.push('Gharrawain (Umariyatain)');
      steps.push('Gharrawain: ahli waris hanya pasangan, ayah, dan ibu. Ibu menerima 1/3 dari sisa setelah bagian pasangan, bukan 1/3 dari seluruh harta.');
    } else {
      give('ibu', THIRD, 'Furudh 1/3 (tidak ada keturunan dan kurang dari dua saudara)');
    }
  }

  // Nenek
  const nIbu = live('nenekIbu');
  const nAyh = live('nenekAyah');
  if (nIbu && nAyh) {
    give('nenekIbu', F(1, 12), 'Furudh 1/6 dibagi dua nenek');
    give('nenekAyah', F(1, 12), 'Furudh 1/6 dibagi dua nenek');
  } else if (nIbu) {
    give('nenekIbu', SIXTH, 'Furudh 1/6');
  } else if (nAyh) {
    give('nenekAyah', SIXTH, 'Furudh 1/6');
  }

  // Ayah / kakek (bila bukan kakekMode)
  const pria = n('ayah') > 0 ? 'ayah' : live('kakek') && !kakekMode ? 'kakek' : null;
  let priaAshabah = false;
  if (pria) {
    if (desc) {
      give(pria, SIXTH, 'Furudh 1/6 (ada keturunan)');
      if (!maleDesc) priaAshabah = true;
    } else if (pria === 'ayah' && input.aturan === 'syafii-khi') {
      give('ayah', THIRD, 'Furudh 1/3 (tidak ada anak, KHI Pasal 177)');
      kasus.push('KHI Pasal 177 (ayah 1/3)');
      steps.push('KHI Pasal 177: ayah mendapat 1/3 bila pewaris tidak meninggalkan anak. Sisa yang muncul dikembalikan lewat radd (Pasal 193).');
    } else {
      priaAshabah = true;
    }
  }

  // Anak perempuan
  if (n('anakP') > 0 && n('anakL') === 0) {
    if (n('anakP') === 1) give('anakP', HALF, 'Furudh 1/2');
    else give('anakP', TWO_THIRD, 'Furudh 2/3, dibagi rata');
  }
  // Cucu perempuan dari anak laki-laki
  if (live('cucuP') && n('cucuL') === 0 && n('anakL') === 0) {
    if (n('anakP') === 0) {
      if (n('cucuP') === 1) give('cucuP', HALF, 'Furudh 1/2');
      else give('cucuP', TWO_THIRD, 'Furudh 2/3, dibagi rata');
    } else if (n('anakP') === 1) {
      give('cucuP', SIXTH, 'Furudh 1/6 (melengkapi 2/3 bersama satu anak perempuan)');
    }
  }

  // Saudara perempuan (di luar kakekMode)
  if (!kakekMode) {
    if (live('saudaraP') && n('saudaraL') === 0 && !femDesc) {
      if (n('saudaraP') === 1) give('saudaraP', HALF, 'Furudh 1/2');
      else give('saudaraP', TWO_THIRD, 'Furudh 2/3, dibagi rata');
    }
    if (live('seayahP') && n('seayahL') === 0 && !femDesc && n('saudaraL') === 0) {
      if (n('saudaraP') === 0) {
        if (n('seayahP') === 1) give('seayahP', HALF, 'Furudh 1/2');
        else give('seayahP', TWO_THIRD, 'Furudh 2/3, dibagi rata');
      } else if (n('saudaraP') === 1) {
        give('seayahP', SIXTH, 'Furudh 1/6 (melengkapi 2/3 bersama satu saudari kandung)');
      }
    }
  }

  // Saudara seibu
  const seibuTotal = (live('seibuL') ? n('seibuL') : 0) + (live('seibuP') ? n('seibuP') : 0);
  if (seibuTotal === 1) {
    give(live('seibuL') ? 'seibuL' : 'seibuP', SIXTH, 'Furudh 1/6');
  } else if (seibuTotal >= 2) {
    for (const k of ['seibuL', 'seibuP'] as HeirKey[]) {
      if (live(k)) give(k, THIRD.mul(F(n(k), seibuTotal)), 'Furudh 1/3 dibagi rata (laki-laki sama dengan perempuan)');
    }
  }

  // ---------- Akdariyah ----------
  const akdariyah =
    n('suami') === 1 && n('ibu') === 1 && n('kakek') === 1 && (n('saudaraP') === 1 || n('seayahP') === 1) &&
    HEIR_KEYS.filter((k) => !['suami', 'ibu', 'kakek', 'saudaraP', 'seayahP'].includes(k)).every((k) => n(k) === 0) &&
    !(n('saudaraP') === 1 && n('seayahP') === 1);
  if (akdariyah) {
    kasus.push('Akdariyah');
    const sis: HeirKey = n('saudaraP') === 1 ? 'saudaraP' : 'seayahP';
    steps.push("Akdariyah: suami 1/2, ibu 1/3, kakek 1/6, saudari 1/2 (jumlah 4/3 lebih dari 1, jadi 'aul). Asal masalah 6 menjadi 9: suami 3, ibu 2, kakek 1, saudari 3. Bagian kakek dan saudari (1 + 3 = 4) digabung dan dibagi 2:1 untuk kakek dan saudari, sehingga asal masalah menjadi 27: suami 9, ibu 6, kakek 8, saudari 4.");
    share.clear();
    basis.clear();
    give('suami', F(9, 27), 'Furudh 1/2 dengan \'aul (Akdariyah)');
    give('ibu', F(6, 27), 'Furudh 1/3 dengan \'aul (Akdariyah)');
    give('kakek', F(8, 27), "Furudh 1/6 digabung bagian saudari, dibagi 2:1 (Akdariyah)");
    give(sis, F(4, 27), "Furudh 1/2 digabung bagian kakek, dibagi 2:1 (Akdariyah)");
    return finalize();
  }

  // ---------- Kakek bersama saudara (Zaid bin Tsabit) ----------
  if (kakekMode) {
    kasus.push('Kakek bersama saudara');
    let F0 = Frac.ZERO;
    for (const f of share.values()) F0 = F0.add(f);
    const R = Frac.ONE.sub(F0);
    const a = n('saudaraL'), b = n('saudaraP'), c = n('seayahL'), d = n('seayahP');
    const U = 2 + 2 * a + b + 2 * c + d;
    const muq = R.isPos() ? R.mul(F(2, U)) : Frac.ZERO;
    const third = R.isPos() ? R.div(F(3)) : Frac.ZERO;
    const K = Frac.max(muq, third, SIXTH);
    const kb = K.eq(SIXTH) && !K.eq(muq) && !K.eq(third) ? 'Furudh 1/6 dari seluruh harta' : K.eq(muq) ? 'Muqasamah (berbagi seperti saudara laki-laki)' : '1/3 dari sisa';
    give('kakek', K, kb);
    steps.push(`Kakek bersama saudara: sisa setelah bagian pasti = ${R}. Pilihan terbaik bagi kakek dari tiga: muqasamah ${muq}, 1/3 sisa ${third}, 1/6 dari seluruh harta ${SIXTH}. Kakek mengambil ${K}.`);
    let S = R.sub(K);
    if (S.isNeg()) S = Frac.ZERO;
    const fullPresent = a + b > 0;
    const paternalUnits = 2 * c + d;
    const giveUnits = (kMale: HeirKey, kFemale: HeirKey, cm: number, cf: number, pool: Frac, label: string) => {
      const units = 2 * cm + cf;
      if (units === 0) return;
      const per = pool.div(F(units));
      if (cm > 0) give(kMale, per.mul(F(2 * cm)), label);
      if (cf > 0) give(kFemale, per.mul(F(cf)), label);
    };
    if (fullPresent) {
      if (a === 0 && b === 1) {
        const sis = Frac.min(HALF, S);
        give('saudaraP', sis, 'Sisa bersama kakek (satu saudari kandung, paling banyak 1/2)');
        const rest = S.sub(sis);
        if (paternalUnits > 0 && rest.isPos()) giveUnits('seayahL', 'seayahP', c, d, rest, 'Sisa setelah saudari kandung, dibagi 2:1');
        else if (rest.isPos()) warnings.push('Ada sisa harta yang tidak punya penerima dalam aturan ini; lihat bagian sisa di tabel.');
      } else {
        giveUnits('saudaraL', 'saudaraP', a, b, S, 'Ashabah bersama kakek, laki-laki 2 : perempuan 1');
        if (c + d > 0) {
          for (const k of ['seayahL', 'seayahP'] as HeirKey[]) {
            if (n(k) > 0) blocked.set(k, "dihitung menambah jumlah saudara agar bagian kakek berkurang (mu'addah), tetapi bagiannya diambil saudara kandung");
          }
          steps.push("Mu'addah: saudara seayah ikut dihitung dalam muqasamah agar bagian kakek menyesuaikan, lalu bagian mereka diberikan kepada saudara kandung.");
        }
      }
    } else {
      giveUnits('seayahL', 'seayahP', c, d, S, 'Ashabah bersama kakek, laki-laki 2 : perempuan 1');
    }
    return finalize();
  }

  // ---------- Musyarrakah ----------
  let furudhSum = Frac.ZERO;
  for (const f of share.values()) furudhSum = furudhSum.add(f);
  if (!desc && n('ayah') === 0 && n('kakek') === 0 && seibuTotal >= 2 && live('saudaraL') && furudhSum.eq(Frac.ONE)) {
    kasus.push('Musyarrakah (Himariyah)');
    steps.push('Musyarrakah: bagian pasti sudah habis dibagi, sedangkan saudara kandung laki-laki sebagai ashabah tidak mendapat sisa. Menurut mazhab Syafi\'i (dan Maliki), 1/3 bagian saudara seibu dibagi rata antara saudara seibu dan saudara kandung (laki-laki dan perempuan, tanpa 2:1). Mazhab Hanafi dan Hanbali tidak menerima ini.');
    const pool = THIRD;
    const members: HeirKey[] = ['seibuL', 'seibuP', 'saudaraL', 'saudaraP'];
    const total = members.reduce((s, k) => s + (live(k) ? n(k) : 0), 0);
    for (const k of members) {
      if (live(k)) give(k, pool.mul(F(n(k), total)), 'Musyarrakah: 1/3 dibagi rata dengan saudara seibu');
    }
    return finalize();
  }

  return finalize();

  // ---------- Ashabah, 'aul, radd, hasil ----------
  function finalize(): Result {
    // Ashabah jauh terhalang oleh keturunan laki-laki, ayah, dan kakek (mazhab Syafi'i).
    if (maleDesc || n('ayah') > 0 || n('kakek') > 0) {
      const why = maleDesc ? 'terhalang keturunan laki-laki' : n('ayah') > 0 ? 'terhalang ayah' : 'terhalang kakek';
      for (const k of ['keponakanL', 'keponakanSeayahL', 'pamanKandung', 'pamanSeayah', 'sepupuKandung', 'sepupuSeayah'] as HeirKey[]) block(k, why);
    }
    let sum = Frac.ZERO;
    for (const f of share.values()) sum = sum.add(f);
    let residue = Frac.ONE.sub(sum);

    // Ashabah (hanya bila belum ada pembagian khusus dan masih ada sisa)
    if (!akdariyah && !kakekMode && !kasus.includes('Musyarrakah (Himariyah)')) {
      type G = { nama: string; members: { k: HeirKey; unit: number }[] };
      const groups: G[] = [];
      const m = (k: HeirKey, unit: number) => ({ k, unit });
      if (n('anakL') > 0) groups.push({ nama: 'anak laki-laki', members: [m('anakL', 2), ...(n('anakP') > 0 ? [m('anakP', 1)] : [])] });
      else if (n('cucuL') > 0 && !isBlocked('cucuL')) groups.push({ nama: 'cucu laki-laki', members: [m('cucuL', 2), ...(n('cucuP') > 0 && !isBlocked('cucuP') ? [m('cucuP', 1)] : [])] });
      if (priaAshabah && pria) groups.push({ nama: pria, members: [m(pria, 1)] });
      if (live('saudaraL')) groups.push({ nama: 'saudara kandung', members: [m('saudaraL', 2), ...(live('saudaraP') ? [m('saudaraP', 1)] : [])] });
      else if (live('saudaraP') && femDesc) groups.push({ nama: 'saudari kandung (ashabah bersama anak/cucu perempuan)', members: [m('saudaraP', 1)] });
      if (live('seayahL')) groups.push({ nama: 'saudara seayah', members: [m('seayahL', 2), ...(live('seayahP') ? [m('seayahP', 1)] : [])] });
      else if (live('seayahP') && femDesc && n('saudaraP') === 0) groups.push({ nama: 'saudari seayah (ashabah bersama anak/cucu perempuan)', members: [m('seayahP', 1)] });
      for (const [k, nama] of [
        ['keponakanL', 'keponakan'], ['keponakanSeayahL', 'keponakan seayah'], ['pamanKandung', 'paman kandung'],
        ['pamanSeayah', 'paman seayah'], ['sepupuKandung', 'sepupu'], ['sepupuSeayah', 'sepupu seayah'],
      ] as [HeirKey, string][]) {
        if (n(k) > 0) groups.push({ nama, members: [m(k, 1)] });
      }

      const first = groups[0];
      if (first) {
        // Ashabah bil ghair hanya berlaku bila ada laki-laki penariknya; anak perempuan sendirian sudah furudh.
        const hasMaleTier = first.members.some((x) => x.unit === 2) || first.members.length === 1;
        if (residue.isPos() && hasMaleTier) {
          const units = first.members.reduce((s, x) => s + x.unit * n(x.k), 0);
          const per = residue.div(F(units));
          for (const x of first.members) {
            const add = per.mul(F(x.unit * n(x.k)));
            const had = share.get(x.k);
            if (had) {
              share.set(x.k, had.add(add));
              basis.set(x.k, `${basis.get(x.k)} + sisa sebagai ashabah`);
            } else {
              share.set(x.k, add);
              basis.set(x.k, first.members.length > 1 && x.unit === 1 ? 'Ashabah bil ghair (bersama saudara laki-lakinya, laki-laki 2 : perempuan 1)' : first.members.length === 1 && first.nama.startsWith('saudari') ? "Ashabah ma'al ghair" : 'Ashabah (menerima sisa)');
            }
          }
          steps.push(`Sisa ${residue} setelah bagian pasti diberikan kepada ashabah terdekat: ${first.nama}.`);
          for (const g of groups.slice(1)) for (const x of g.members) block(x.k, `terhalang ashabah yang lebih dekat (${first.nama})`);
          residue = Frac.ZERO;
          sum = Frac.ONE;
        } else if (!residue.isPos()) {
          for (const g of groups) for (const x of g.members) {
            if (!share.has(x.k)) block(x.k, 'tidak mendapat bagian karena harta sudah habis dibagi kepada ahli waris yang bagiannya pasti');
          }
        }
      }
    }

    // 'Aul
    if (sum.gt(Frac.ONE)) {
      let den = 1n;
      for (const f of share.values()) den = lcm(den, f.d);
      const sumN = sum.mul(Frac.of(den)).n; // jumlah pembilang pada asal masalah
      if (!kasus.includes('Akdariyah')) {
        steps.push(`'Aul: asal masalah ${den}, jumlah bagian ${sumN} lebih besar dari asal masalah. Penyebut dinaikkan menjadi ${sumN} sehingga setiap ahli waris berkurang secara seimbang.`);
        kasus.push("'Aul");
      }
      for (const [k, f] of share) share.set(k, f.div(sum));
      for (const k of share.keys()) basis.set(k, `${basis.get(k)} (dengan 'aul)`);
      residue = Frac.ZERO;
    }

    // Radd / sisa
    let baitulMal = Frac.ZERO;
    if (residue.isPos()) {
      if (input.aturan === 'syafii-khi') {
        const eligible = [...share.entries()].filter(([k]) => k !== 'suami' && k !== 'istri');
        let base = Frac.ZERO;
        for (const [, f] of eligible) base = base.add(f);
        if (eligible.length > 0 && base.isPos()) {
          for (const [k, f] of eligible) {
            share.set(k, f.add(residue.mul(f).div(base)));
            basis.set(k, `${basis.get(k)} + radd`);
          }
          steps.push(`Radd: sisa ${residue} dikembalikan kepada ahli waris yang menerima bagian pasti, kecuali suami/istri, sebanding dengan bagian masing-masing (KHI Pasal 193).`);
          kasus.push('Radd');
        } else {
          baitulMal = residue;
          warnings.push('Sisa harta tidak bisa di-radd karena hanya ada suami/istri sebagai ahli waris. Sisa diserahkan ke Baitul Mal atau ditentukan ulama/Pengadilan Agama (bisa jatuh ke dzawil arham).');
        }
      } else {
        baitulMal = residue;
        steps.push(`Sisa ${residue} tidak ada ashabah. Menurut Syafi'i klasik, sisa diserahkan ke Baitul Mal (tanpa radd).`);
        warnings.push("Menurut Syafi'i klasik sisa diserahkan ke Baitul Mal. Banyak ulama Syafi'i belakangan dan KHI menggantinya dengan radd; coba aturan kedua untuk membandingkan.");
      }
    }

    // Bila tidak ada ahli waris sama sekali
    if (share.size === 0 && baitulMal.isZero()) baitulMal = Frac.ONE;

    // Pemeriksaan: total harus tepat 1
    let total = baitulMal;
    for (const f of share.values()) total = total.add(f);
    if (!total.eq(Frac.ONE)) {
      return { ok: false, errors: [`Pemeriksaan internal gagal: jumlah bagian ${total}, seharusnya 1. Kasus ini di luar cakupan kalkulator; konsultasikan ke ulama.`] };
    }

    // Susun baris
    const rows: Row[] = [];
    const warisanBig = warisan;
    for (const k of HEIR_KEYS) {
      const f = share.get(k);
      if (!f || n(k) === 0 || f.isZero()) continue;
      const per = f.div(F(n(k)));
      rows.push({
        key: k, label: LABEL[k], count: n(k), share: f, perPerson: per, basis: basis.get(k) ?? '',
        note: note.get(k), amount: f.roundTimes(warisanBig), amountPerPerson: per.roundTimes(warisanBig),
      });
    }
    if (!baitulMal.isZero()) {
      rows.push({
        key: 'baitulmal', label: 'Sisa (Baitul Mal / ditentukan ulama)', count: 1, share: baitulMal, perPerson: baitulMal,
        basis: 'Sisa tanpa penerima', amount: baitulMal.roundTimes(warisanBig), amountPerPerson: baitulMal.roundTimes(warisanBig),
      });
    }

    const blockedList = [...blocked.entries()].map(([key, reason]) => ({ key, label: LABEL[key], reason }));
    warnings.push('Hasil ini alat bantu belajar, bukan fatwa. Untuk pembagian nyata, konsultasikan ke ustadz yang paham faraidh atau Pengadilan Agama.');
    if (rows.reduce((s, r) => s + r.amount, 0n) !== warisanBig) {
      warnings.push('Ada selisih pembulatan Rp1 sampai beberapa rupiah antara jumlah nominal dan total harta; ini normal karena pembulatan per ahli waris.');
    }

    return {
      ok: true, rows, blocked: blockedList, steps, warnings, kasus: [...new Set(kasus)],
      breakdown: { totalHarta, hakPasangan, biayaJenazah: biaya, hutang, wasiatDipakai, wasiatDitolak, warisan },
    };
  }
}

/**
 * KHI Pasal 185: cucu menggantikan orang tuanya yang wafat lebih dulu.
 * Dihitung sebagai satu anak (laki-laki bila cucu dari anak laki-laki, perempuan bila dari anak perempuan)
 * yang bagiannya dibagi kepada cucu itu, laki-laki 2 : perempuan 1. Bagian pengganti tidak melebihi bagian anak sederajat.
 */
function hitungPengganti(input: Input): Result {
  const a = input.ahli;
  const g = (k: HeirKey) => a[k] ?? 0;
  const garisL = g('cucuL') + g('cucuP') > 0;
  const garisP = g('cucuLdariP') + g('cucuPdariP') > 0;
  const mod: Partial<Record<HeirKey, number>> = { ...a };
  for (const k of ['cucuL', 'cucuP', 'cucuLdariP', 'cucuPdariP'] as HeirKey[]) delete mod[k];
  mod.anakL = g('anakL') + (garisL ? 1 : 0);
  mod.anakP = g('anakP') + (garisP ? 1 : 0);
  const r = hitungWaris({ ...input, ahli: mod });
  if (!r.ok) return r;

  const warisan = r.breakdown.warisan;
  const rows: Row[] = [];
  const bagiPengganti = (per: Frac, kL: HeirKey, kP: HeirKey, nama: string) => {
    const l = g(kL), p = g(kP);
    const unit = per.div(Frac.of(2 * l + p));
    const basis = `Ahli waris pengganti ${nama} (KHI Pasal 185), laki-laki 2 : perempuan 1`;
    for (const [k, c, u] of [[kL, l, 2], [kP, p, 1]] as [HeirKey, number, number][]) {
      if (c === 0) continue;
      const pp = unit.mul(Frac.of(u));
      rows.push({ key: k, label: LABEL[k], count: c, share: pp.mul(Frac.of(c)), perPerson: pp, basis,
        amount: pp.mul(Frac.of(c)).roundTimes(warisan), amountPerPerson: pp.roundTimes(warisan) });
    }
  };
  for (const row of r.rows) {
    if ((row.key === 'anakL' && garisL) || (row.key === 'anakP' && garisP)) {
      const real = row.key === 'anakL' ? g('anakL') : g('anakP');
      if (real > 0) {
        const sh = row.perPerson.mul(Frac.of(real));
        rows.push({ ...row, count: real, share: sh, amount: sh.roundTimes(warisan) });
      }
      if (row.key === 'anakL') bagiPengganti(row.perPerson, 'cucuL', 'cucuP', 'anak laki-laki yang wafat lebih dulu');
      else bagiPengganti(row.perPerson, 'cucuLdariP', 'cucuPdariP', 'anak perempuan yang wafat lebih dulu');
    } else rows.push(row);
  }
  const urutan = new Map(HEIR_KEYS.map((k, i) => [k as string, i]));
  rows.sort((x, y) => (urutan.get(x.key) ?? 99) - (urutan.get(y.key) ?? 99));

  const steps = [
    'KHI Pasal 185: cucu diperlakukan menggantikan orang tuanya yang wafat lebih dulu. Satu garis pengganti dihitung sebagai satu anak, lalu bagiannya dibagi kepada cucu laki-laki 2 : perempuan 1. Bagian pengganti tidak melebihi bagian anak sederajat.',
    ...r.steps,
  ];
  const warnings = [
    'Pasal 185 dihitung dengan anggapan satu anak laki-laki dan/atau satu anak perempuan pewaris yang wafat lebih dulu. Pengganti yang terhalang Pasal 173 (misalnya membunuh pewaris) tidak dihitung otomatis.',
    ...r.warnings,
  ];
  return { ...r, rows, steps, warnings, kasus: ['Ahli waris pengganti (KHI Pasal 185)', ...r.kasus] };
}
