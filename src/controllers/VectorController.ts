import type { Ticker } from "pixi.js";

import { animate } from "../animation/animate";
import { addVectors, lerpVector, scaleVector, type Vector } from "../math/vector";

export class VectorController {
    private current: Vector = { x: 1, y: 1 };

    private cancelAnimation: (() => void) | null = null;

    constructor(
        private ticker: Ticker,
        private onChange: () => void
    ) { }

    get value(): Vector {
        return { ...this.current };
    }

    goTo(target: Vector, onComplete?: () => void) {
        if (
            !Number.isFinite(target.x) ||
            !Number.isFinite(target.y)
        ) return;

        this.cancelAnimation?.();

        const start = { ...this.current };
        const end = { ...target };

        this.cancelAnimation = animate(
            this.ticker,
            600,
            (t) => {
                this.current = lerpVector(start, end, t);

                this.onChange();
            },
            () => {
                this.current = { ...end };
                this.cancelAnimation = null;
                onComplete?.();
            }
        );
    }

    scale(scalar: number) {
        this.goTo(
            scaleVector(this.current, scalar)
        );
    }

    add(vector: Vector) {
        this.goTo(
            addVectors(this.current, vector)
        );
    }

    reset() {
        this.goTo({ x: 1, y: 1 });
    }

    set(vector: Vector) {
        this.cancelAnimation?.();
        this.cancelAnimation = null;
        this.current = { ...vector };
        this.onChange();
    }
}