import type { Ticker } from "pixi.js";
import { IDENTITY, lerpMatrix, lineDirection, type Matrix, type TimelineLayout } from "../math/matrix";
import { animate } from "../animation/animate";

export class MatrixController {
  private current: Matrix = { ...IDENTITY };
  private layout: TimelineLayout = { amount: 0, direction: null };
  private cancelAnimation: (() => void) | null = null;

  constructor(private ticker: Ticker, private onChange: () => void) {}

  get value(): Matrix { return { ...this.current }; }
  get timelineLayout(): TimelineLayout { return this.layout; }

  apply(target: Matrix, onComplete?: () => void) {
    this.cancelAnimation?.();
    const start = { ...this.current };
    const end = { ...target };
    const from = this.layout;
    const targetDirection = lineDirection(end);
    const toAmount = targetDirection ? 1 : 0;
    let toDirection = targetDirection ?? from.direction;
    // Keep the same end of the line facing forward during a rotation.
    if (from.direction && toDirection &&
        from.direction.x * toDirection.x + from.direction.y * toDirection.y < 0) {
      toDirection = { x: -toDirection.x, y: -toDirection.y };
    }

    this.cancelAnimation = animate(this.ticker, 800, (t) => {
      this.current = lerpMatrix(start, end, t);
      let direction = toDirection;
      if (from.direction && toDirection) {
        const x = from.direction.x + (toDirection.x - from.direction.x) * t;
        const y = from.direction.y + (toDirection.y - from.direction.y) * t;
        const length = Math.hypot(x, y);
        direction = { x: x / length, y: y / length };
      }
      this.layout = {
        amount: from.amount + (toAmount - from.amount) * t,
        direction,
      };
      this.onChange();
    }, () => {
      this.current = { ...end };
      this.layout = { amount: toAmount, direction: targetDirection ? toDirection : null };
      this.cancelAnimation = null;
      this.onChange();
      onComplete?.();
    });
  }

  set(matrix: Matrix) {
    this.cancelAnimation?.();
    this.cancelAnimation = null;
    this.current = { ...matrix };
    const direction = lineDirection(matrix);
    this.layout = { amount: direction ? 1 : 0, direction };
    this.onChange();
  }

  reset() { this.apply(IDENTITY); }
}
