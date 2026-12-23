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