import type { Ticker } from "pixi.js";

import {
    addVectors,
    scaleVector,
    lerpVector,
    type Vector,
} from "../math/matrix";

import { animate } from "../animation/animate";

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

    private moveTo(target: Vector) {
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
            }
        );
    }

    scale(scalar: number) {
        this.moveTo(
            scaleVector(this.current, scalar)
        );
    }

    add(vector: Vector) {
        this.moveTo(
            addVectors(this.current, vector)
        );
    }

    reset() {
        this.moveTo({ x: 1, y: 1 });
    }

    goTo(vector: Vector) {
        this.moveTo(vector);
    }
}