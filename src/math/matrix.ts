export type Vector = {
  x: number;
  y: number;
};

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

export function scaleVector(v: Vector, k: number): Vector {
  return {
    x: v.x * k,
    y: v.y * k,
  };
}

export function addVectors(v: Vector, u: Vector): Vector {
  return {
    x: v.x + u.x,
    y: v.y + u.y,
  };
}

export function transformVector(m: Matrix, v: Vector): Vector {
  return {
    x: m.a * v.x + m.b * v.y,
    y: m.c * v.x + m.d * v.y,
  };
}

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

export function lerpVector(
  from: Vector,
  to: Vector,
  t: number
): Vector {
  return {
    x: from.x + (to.x - from.x) * t,
    y: from.y + (to.y - from.y) * t,
  };
}