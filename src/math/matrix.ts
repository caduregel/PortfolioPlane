export type Matrix = {
  a: number;
  b: number;
  c: number;
  d: number;
};

export const IDENTITY: Matrix = {
  a: 1, b: 0,
  c: 0, d: 1,
};

export function determinant(m: Matrix): number {
  return m.a * m.d - m.b * m.c;
}

export function lerpMatrix(
  from: Matrix,
  to: Matrix,
  t: number
): Matrix {
  return {
    a: from.a + (to.a - from.a) * t,
    b: from.b + (to.b - from.b) * t,
    c: from.c + (to.c - from.c) * t,
    d: from.d + (to.d - from.d) * t,
  };
}
/** Unit direction of the image for a rank-one matrix, or null for other ranks. */
export function lineDirection(m: Matrix): { x: number; y: number } | null {
  const scale = Math.max(Math.abs(m.a), Math.abs(m.b), Math.abs(m.c), Math.abs(m.d));
  if (!Number.isFinite(scale) || scale === 0) return null;

  // Normalize first so the rank test is independent of the matrix's scale.
  const a = m.a / scale, b = m.b / scale;
  const c = m.c / scale, d = m.d / scale;
  if (Math.abs(a * d - b * c) > 1e-8) return null;

  let x = a, y = c;
  if (Math.hypot(b, d) > Math.hypot(a, c)) {
    x = b;
    y = d;
  }
  const length = Math.hypot(x, y);
  // Keep the timeline direction consistent as the columns change.
  const sign = Math.abs(x) > 1e-8 ? (x < 0 ? -1 : 1) : (y < 0 ? -1 : 1);
  return { x: sign * x / length, y: sign * y / length };
}

export type TimelineLayout = {
  amount: number;
  direction: { x: number; y: number } | null;
};
