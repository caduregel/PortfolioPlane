import type { Matrix } from "./matrix";

export type Vector = {
    x: number;
    y: number;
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
