import { UNIT } from "../config";

export function mathToScreen(
    x: number,
    y: number,
    width: number,
    height: number
) {
    return {
        x: width / 2 + x * UNIT,
        y: height / 2 - y * UNIT,
    };
}

export function screenToMath(
    x: number,
    y: number,
    width: number,
    height: number
) {
    return {
        x: (x - width / 2) / UNIT,
        y: (height / 2 - y) / UNIT,
    };
}