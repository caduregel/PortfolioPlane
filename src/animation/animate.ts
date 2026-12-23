import type { Ticker } from "pixi.js";
import { easeInOutCubic } from "./easing";

export function animate(
    ticker: Ticker,
    duration: number,
    onUpdate: (t: number) => void,
    onComplete?: () => void
): () => void {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        duration = 0;
    }
    const startTime = performance.now();

    const update = () => {
        const elapsed = performance.now() - startTime;

        const t = duration <= 0
            ? 1
            : Math.min(elapsed / duration, 1);

        onUpdate(easeInOutCubic(t));

        if (t >= 1) {
            ticker.remove(update);
            onComplete?.();
        }
    };

    ticker.add(update);

    return () => {
        ticker.remove(update);
    };
}