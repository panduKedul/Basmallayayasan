// Pecahan eksak (BigInt). Hitungan waris tidak boleh memakai desimal.

const abs = (a: bigint): bigint => (a < 0n ? -a : a);

export const gcd = (a: bigint, b: bigint): bigint => {
  a = abs(a);
  b = abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
};

export const lcm = (a: bigint, b: bigint): bigint => (a === 0n || b === 0n ? 0n : (abs(a) / gcd(a, b)) * abs(b));

export class Frac {
  readonly n: bigint;
  readonly d: bigint;

  constructor(n: bigint, d: bigint = 1n) {
    if (d === 0n) throw new Error('Penyebut nol');
    if (d < 0n) {
      n = -n;
      d = -d;
    }
    const g = gcd(n, d) || 1n;
    this.n = n / g;
    this.d = d / g;
  }

  static of(n: number | bigint, d: number | bigint = 1): Frac {
    return new Frac(BigInt(n), BigInt(d));
  }

  static readonly ZERO = new Frac(0n);
  static readonly ONE = new Frac(1n);

  add(o: Frac): Frac {
    return new Frac(this.n * o.d + o.n * this.d, this.d * o.d);
  }
  sub(o: Frac): Frac {
    return new Frac(this.n * o.d - o.n * this.d, this.d * o.d);
  }
  mul(o: Frac): Frac {
    return new Frac(this.n * o.n, this.d * o.d);
  }
  div(o: Frac): Frac {
    return new Frac(this.n * o.d, this.d * o.n);
  }
  cmp(o: Frac): number {
    const l = this.n * o.d;
    const r = o.n * this.d;
    return l < r ? -1 : l > r ? 1 : 0;
  }
  eq(o: Frac): boolean {
    return this.cmp(o) === 0;
  }
  lt(o: Frac): boolean {
    return this.cmp(o) < 0;
  }
  gt(o: Frac): boolean {
    return this.cmp(o) > 0;
  }
  isZero(): boolean {
    return this.n === 0n;
  }
  isPos(): boolean {
    return this.n > 0n;
  }
  isNeg(): boolean {
    return this.n < 0n;
  }
  static max(...xs: Frac[]): Frac {
    return xs.reduce((a, b) => (b.gt(a) ? b : a));
  }
  static min(a: Frac, b: Frac): Frac {
    return b.lt(a) ? b : a;
  }

  /** Bulatkan ke bilangan bulat terdekat setelah dikali jumlah (rupiah). */
  roundTimes(amount: bigint): bigint {
    const num = amount * this.n * 2n + this.d;
    return num / (this.d * 2n);
  }

  toString(): string {
    return this.d === 1n ? `${this.n}` : `${this.n}/${this.d}`;
  }
  toNumber(): number {
    return Number(this.n) / Number(this.d);
  }
}
