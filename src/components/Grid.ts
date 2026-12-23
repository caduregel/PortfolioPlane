import { Graphics } from "pixi.js";
import { UNIT } from "../config";
import type { Matrix } from "../math/matrix";
import { mathToScreen } from "../math/coordinates";
import { transformVector } from "../math/vector";

export class Grid extends Graphics {
    draw(width: number, height: number, matrix: Matrix) {
        this.clear();

        const extent = UNIT;

        const drawLine = (
            start: { x: number, y: number },
            end: { x: number, y: number }
        ) => {
            const p1 = transformVector(matrix, start);
            const p2 = transformVector(matrix, end);

            const s1 = mathToScreen(p1.x, p1.y, width, height);
            const s2 = mathToScreen(p2.x, p2.y, width, height);

            this.moveTo(s1.x, s1.y);
            this.lineTo(s2.x, s2.y);
        }

        for (let i = -extent; i <= extent; i++) {
            drawLine({ x: i, y: -extent }, { x: i, y: extent });
            drawLine({ x: -extent, y: i }, { x: extent, y: i });
        }


        this.stroke({
            color: 0xffffff,
            width: 1,
            alpha: 0.1,
        });
    }
}