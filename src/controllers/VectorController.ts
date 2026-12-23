import type { Ticker } from "pixi.js";

import { animate } from "../animation/animate";
import { addVectors, lerpVector, scaleVector, type Vector } from "../math/vector";

export type AdditionPreview = { start: Vector; addition: Vector; progress: number };

export class VectorController {
    private current: Vector = { x: 1, y: 1 };

    private preview: AdditionPreview | null = null;

    private cancelAnimation: (() => void) | null = null;

    constructor(
        private ticker: Ticker,
        private onChange: () => void
    ) { }

    get value(): Vector {
        return { ...this.current };
    }

    get additionPreview(): AdditionPreview | null {
        return this.preview;
    }

    goTo(target: Vector, onComplete?: () => void, addition?: Vector) {
        if (
            !Number.isFinite(target.x) ||
            !Number.isFinite(target.y)
        ) return;

        this.cancelAnimation?.();

        const start = { ...this.current };
        const end = { ...target };
        this.preview = addition ? { start, addition: { ...addition }, progress: 0 } : null;

        this.cancelAnimation = animate(
            this.ticker,
            addition ? 1100 : 600,
            (t) => {
                this.current = lerpVector(start, end, t);
                if (this.preview) this.preview.progress = t;

                this.onChange();
            },
            () => {
                this.current = { ...end };
                this.preview = null;
                this.onChange();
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

    add(vector: Vector, onComplete?: () => void) {
        this.goTo(addVectors(this.current, vector), onComplete, vector);
    }

    reset() {
        this.goTo({ x: 1, y: 1 });
    }

    set(vector: Vector) {
        this.cancelAnimation?.();
        this.cancelAnimation = null;
        this.current = { ...vector };
        this.preview = null;
        this.onChange();
    }
}