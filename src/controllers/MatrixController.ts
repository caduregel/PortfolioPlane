import type { Ticker } from "pixi.js";

import {
    IDENTITY,
    lerpMatrix,
    type Matrix,
} from "../math/matrix";

import { animate } from "../animation/animate";

export class MatrixController {
    private current: Matrix = { ...IDENTITY };

    private cancelAnimation: (() => void) | null = null;

    constructor(
        private ticker: Ticker,
        private onChange: () => void
    ) { }

    get value(): Matrix {
        return { ...this.current };
    }

    apply(target: Matrix, onComplete?: () => void) {
        this.cancelAnimation?.();

        const start = { ...this.current };
        const end = { ...target };

        this.cancelAnimation = animate(
            this.ticker,
            800,
            (t) => {
                this.current = lerpMatrix(start, end, t);

                this.onChange();
            },
            () => {
                this.current = { ...end };
                this.cancelAnimation = null;
                onComplete?.();
            }
        );
    }

    set(matrix: Matrix) {
        this.cancelAnimation?.();
        this.cancelAnimation = null;
        this.current = { ...matrix };
        this.onChange();
    }

    reset() {
        this.apply(IDENTITY);
    }
}