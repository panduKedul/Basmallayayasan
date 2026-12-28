import { describe, expect, it } from 'vitest';
import { hitungWaris, type HeirKey, type Input } from './engine';

const base = (ahli: Partial<Record<HeirKey, number>>, extra: Partial<Input> = {}): Input => ({
  harta: 1_200_000_000, hutang: 0, biayaJenazah: 0, wasiat: 0, persenHartaBersama: 0, aturan: 'syafii-klasik', ahli, ...extra,
});

function bagian(input: Input): Record<string, string> {
  const r = hitungWaris(input);
  if (!r.ok) throw new Error(r.errors.join('; '));
  const out: Record<string, string> = {};
  for (const row of r.rows) out[row.key] = row.share.toString();
  return out;
}

describe('kasus klasik buku faraidh', () => {
  it('Gharrawain: suami + ayah + ibu', () => {
    expect(bagian(base({ suami: 1, ayah: 1, ibu: 1 }))).toEqual({ suami: '1/2', ibu: '1/6', ayah: '1/3' });
  });
  it('Gharrawain: istri + ayah + ibu', () => {
    expect(bagian(base({ istri: 1, ayah: 1, ibu: 1 }))).toEqual({ istri: '1/4', ibu: '1/4', ayah: '1/2' });
  });
  it('Ayah + ibu saja: ibu 1/3, ayah sisa', () => {
    expect(bagian(base({ ayah: 1, ibu: 1 }))).toEqual({ ibu: '1/3', ayah: '2/3' });
  });
  it("'Aul 6 ke 7: suami + 2 saudari kandung", () => {
    expect(bagian(base({ suami: 1, saudaraP: 2 }))).toEqual({ suami: '3/7', saudaraP: '4/7' });
  });
  it("'Aul 6 ke 8: suami + 2 saudari kandung + ibu", () => {
    expect(bagian(base({ suami: 1, saudaraP: 2, ibu: 1 }))).toEqual({ suami: '3/8', ibu: '1/8', saudaraP: '1/2' });
  });
  it("'Aul 6 ke 9: suami + 2 saudari kandung + 2 saudara seibu", () => {
    expect(bagian(base({ suami: 1, saudaraP: 2, seibuL: 2 }))).toEqual({ suami: '1/3', seibuL: '2/9', saudaraP: '4/9' });
  });
  it("Mimbariyah 24 ke 27: istri + 2 anak perempuan + ayah + ibu", () => {
    expect(bagian(base({ istri: 1, anakP: 2, ayah: 1, ibu: 1 }))).toEqual({ istri: '1/9', anakP: '16/27', ibu: '4/27', ayah: '4/27' });
  });
  it('Akdariyah 27: suami + ibu + kakek + saudari kandung', () => {
    expect(bagian(base({ suami: 1, ibu: 1, kakek: 1, saudaraP: 1 }))).toEqual({ suami: '1/3', ibu: '2/9', kakek: '8/27', saudaraP: '4/27' });
  });
  it('Musyarrakah: suami + ibu + 2 saudara seibu + saudara kandung', () => {
    const b = bagian(base({ suami: 1, ibu: 1, seibuL: 2, saudaraL: 1 }));
    expect(b).toEqual({ suami: '1/2', ibu: '1/6', seibuL: '2/9', saudaraL: '1/9' });
  });
});

describe('anak dan ashabah', () => {
  it('Anak laki-laki 2 + anak perempuan 1 + istri', () => {
    expect(bagian(base({ istri: 1, anakL: 2, anakP: 1 }))).toEqual({ istri: '1/8', anakL: '7/10', anakP: '7/40' });
  });
  it('Satu anak perempuan + saudari kandung: ashabah ma\'al ghair', () => {
    expect(bagian(base({ anakP: 1, saudaraP: 1 }))).toEqual({ anakP: '1/2', saudaraP: '1/2' });
  });
  it('Ayah + anak perempuan: ayah 1/6 + sisa', () => {
    expect(bagian(base({ ayah: 1, anakP: 1 }))).toEqual({ anakP: '1/2', ayah: '1/2' });
  });
  it('Ayah + anak laki-laki: ayah hanya 1/6', () => {
    expect(bagian(base({ ayah: 1, anakL: 1 }))).toEqual({ anakL: '5/6', ayah: '1/6' });
  });
  it('Cucu perempuan melengkapi 2/3 bersama satu anak perempuan', () => {
    expect(bagian(base({ anakP: 1, cucuP: 1, ayah: 1 }))).toEqual({ anakP: '1/2', cucuP: '1/6', ayah: '1/3' });
  });
  it('Anak laki-laki menghalangi cucu', () => {
    const r = hitungWaris(base({ anakL: 1, cucuL: 2 }));
    expect(r.ok && r.blocked.map((b) => b.key)).toContain('cucuL');
  });
  it('Ibu + paman kandung', () => {
    expect(bagian(base({ ibu: 1, pamanKandung: 1 }))).toEqual({ ibu: '1/3', pamanKandung: '2/3' });
  });
  it('Ayah menghalangi saudara dan kakek', () => {
    const r = hitungWaris(base({ ayah: 1, kakek: 1, saudaraL: 2 }));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.blocked.map((b) => b.key).sort()).toEqual(['kakek', 'saudaraL']);
  });
});

describe('kakek bersama saudara (Zaid)', () => {
  it('Kakek + 1 saudara kandung laki-laki: muqasamah 1/2', () => {
    expect(bagian(base({ kakek: 1, saudaraL: 1 }))).toEqual({ kakek: '1/2', saudaraL: '1/2' });
  });
  it('Kakek + 3 saudara kandung laki-laki: 1/3 sisa', () => {
    expect(bagian(base({ kakek: 1, saudaraL: 3 }))).toEqual({ kakek: '1/3', saudaraL: '2/3' });
  });
  it('Kakek + ibu + 1 saudara kandung laki-laki', () => {
    expect(bagian(base({ kakek: 1, ibu: 1, saudaraL: 1 }))).toEqual({ ibu: '1/3', kakek: '1/3', saudaraL: '1/3' });
  });
  it("Saudara seayah dihitung (mu'addah) tetapi tidak menerima", () => {
    const b = bagian(base({ kakek: 1, saudaraL: 1, seayahL: 1 }));
    expect(b).toEqual({ kakek: '1/3', saudaraL: '2/3' });
  });
});

describe('radd dan sisa', () => {
  it('Syafii klasik: sisa ke Baitul Mal', () => {
    expect(bagian(base({ anakP: 1, ibu: 1 }))).toEqual({ anakP: '1/2', ibu: '1/6', baitulmal: '1/3' });
  });
  it('KHI: radd tanpa suami/istri', () => {
    expect(bagian(base({ anakP: 1, ibu: 1 }, { aturan: 'syafii-khi' }))).toEqual({ anakP: '3/4', ibu: '1/4' });
  });
  it('KHI: pasangan tidak ikut radd', () => {
    expect(bagian(base({ istri: 1, anakP: 1 }, { aturan: 'syafii-khi' }))).toEqual({ istri: '1/8', anakP: '7/8' });
  });
  it('KHI Pasal 177: ayah 1/3 tanpa anak, sisa radd', () => {
    expect(bagian(base({ ayah: 1, ibu: 1 }, { aturan: 'syafii-khi' }))).toEqual({ ayah: '1/2', ibu: '1/2' });
    expect(bagian(base({ ayah: 1, ibu: 1 }))).toEqual({ ayah: '2/3', ibu: '1/3' });
  });
  it('KHI Pasal 177: ayah + ibu + suami (gharrawain) tetap 1/2, 1/6, 1/3', () => {
    expect(bagian(base({ suami: 1, ayah: 1, ibu: 1 }, { aturan: 'syafii-khi' }))).toEqual({ suami: '1/2', ayah: '1/3', ibu: '1/6' });
  });
  it('KHI Pasal 177: ada anak, ayah tetap 1/6 + ashabah', () => {
    expect(bagian(base({ ayah: 1, anakP: 1 }, { aturan: 'syafii-khi' }))).toEqual(bagian(base({ ayah: 1, anakP: 1 })));
  });
  it('KHI Pasal 185: cucu dari anak laki-laki wafat bersama anak laki-laki hidup', () => {
    expect(bagian(base({ anakL: 1, cucuL: 1 }, { aturan: 'syafii-khi' }))).toEqual({ anakL: '1/2', cucuL: '1/2' });
    expect(bagian(base({ anakL: 1, cucuL: 1 }))).toEqual({ anakL: '1' });
  });
  it('KHI Pasal 185: cucu dari anak perempuan menggantikan, laki-laki 2 : perempuan 1', () => {
    expect(bagian(base({ anakL: 1, cucuLdariP: 1, cucuPdariP: 1 }, { aturan: 'syafii-khi' }))).toEqual({ anakL: '2/3', cucuLdariP: '2/9', cucuPdariP: '1/9' });
  });
  it('Syafii klasik: cucu dari anak perempuan tidak mewarisi', () => {
    const r = hitungWaris(base({ anakL: 1, cucuLdariP: 1 }));
    expect(r.ok && r.blocked.map((b) => b.key)).toContain('cucuLdariP');
  });
  it('KHI Pasal 209: wasiat wajibah dikurangkan dan dibatasi 1/3', () => {
    const r = hitungWaris(base({ anakL: 1 }, { aturan: 'syafii-khi', wasiatWajibah: 100_000_000 }));
    expect(r.ok && r.breakdown.wasiatDipakai).toBe(100_000_000n);
    const t = hitungWaris(base({ anakL: 1 }, { aturan: 'syafii-khi', wasiatWajibah: 900_000_000 }));
    expect(t.ok && t.breakdown.wasiatDipakai).toBe(400_000_000n);
    const k = hitungWaris(base({ anakL: 1 }, { wasiatWajibah: 100_000_000 }));
    expect(k.ok && k.breakdown.wasiatDipakai).toBe(0n);
  });
  it('Hanya pasangan: sisa ke Baitul Mal dengan peringatan', () => {
    const r = hitungWaris(base({ istri: 1 }, { aturan: 'syafii-khi' }));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.rows.find((x) => x.key === 'baitulmal')?.share.toString()).toBe('3/4');
      expect(r.warnings.join(' ')).toMatch(/hanya ada suami\/istri/);
    }
  });
});

describe('harta dan validasi', () => {
  it('Hitung harta bersih: biaya, hutang, wasiat 1/3', () => {
    const r = hitungWaris(base({ anakL: 1 }, { harta: 1_000_000_000, biayaJenazah: 20_000_000, hutang: 100_000_000, wasiat: 500_000_000 }));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.breakdown.wasiatDipakai).toBe(293_333_333n);
      expect(r.breakdown.wasiatDitolak).toBe(206_666_667n);
      expect(r.breakdown.warisan).toBe(586_666_667n);
      expect(r.rows[0]!.amount).toBe(586_666_667n);
    }
  });
  it('Harta bersama 50% untuk pasangan yang hidup', () => {
    const r = hitungWaris(base({ istri: 1, anakL: 1 }, { harta: 1_000_000_000, persenHartaBersama: 50 }));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.breakdown.hakPasangan).toBe(500_000_000n);
      expect(r.breakdown.warisan).toBe(500_000_000n);
    }
  });
  it('Menolak suami dan istri sekaligus', () => {
    expect(hitungWaris(base({ suami: 1, istri: 1 })).ok).toBe(false);
  });
  it('Menolak jumlah negatif, pecahan, dan terlalu besar', () => {
    expect(hitungWaris(base({ anakL: -1 })).ok).toBe(false);
    expect(hitungWaris(base({ anakL: 1.5 })).ok).toBe(false);
    expect(hitungWaris(base({ istri: 5 })).ok).toBe(false);
    expect(hitungWaris(base({ anakL: 1 }, { harta: -5 })).ok).toBe(false);
    expect(hitungWaris(base({ anakL: 1 }, { harta: Number.NaN })).ok).toBe(false);
  });
  it('Tanpa ahli waris: seluruh harta ke Baitul Mal', () => {
    const r = hitungWaris(base({}));
    expect(r.ok && r.rows[0]?.key).toBe('baitulmal');
  });
  it('Jumlah semua bagian selalu 1 pada acak kombinasi', () => {
    const keys: HeirKey[] = ['suami', 'istri', 'anakL', 'anakP', 'cucuL', 'cucuP', 'cucuLdariP', 'cucuPdariP', 'ayah', 'ibu', 'kakek', 'nenekIbu', 'nenekAyah', 'saudaraL', 'saudaraP', 'seayahL', 'seayahP', 'seibuL', 'seibuP', 'keponakanL', 'pamanKandung', 'sepupuKandung'];
    let seed = 12345;
    const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    let diuji = 0;
    for (let i = 0; i < 3000; i++) {
      const ahli: Partial<Record<HeirKey, number>> = {};
      for (const k of keys) if (rnd() < 0.25) ahli[k] = 1 + Math.floor(rnd() * 3);
      for (const k of ['ayah', 'ibu', 'kakek', 'nenekIbu', 'nenekAyah', 'suami'] as HeirKey[]) if (ahli[k]) ahli[k] = 1;
      if (ahli.istri) ahli.istri = Math.min(ahli.istri, 4);
      if (ahli.suami && ahli.istri) delete ahli.istri;
      for (const aturan of ['syafii-klasik', 'syafii-khi'] as const) {
        const r = hitungWaris(base(ahli, { aturan }));
        if (!r.ok) throw new Error(`gagal ${JSON.stringify(ahli)} ${aturan}: ${r.errors.join(';')}`);
        let total = 0n;
        for (const row of r.rows) {
          total += row.share.n * 1_000_000n / row.share.d;
          expect(row.share.isNeg()).toBe(false);
        }
        expect(Math.abs(Number(total) - 1_000_000)).toBeLessThanOrEqual(r.rows.length);
        diuji++;
      }
    }
    expect(diuji).toBe(6000);
  });
});
