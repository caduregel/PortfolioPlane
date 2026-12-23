import { Graphics } from "pixi.js";
import { mathToScreen } from "../math/coordinates";
import { cursorColor } from "../config";
import type { Vector } from "../math/vector";

export class VectorGraphic extends Graphics {
    draw(x: number, y: number, width: number, height: number) {
        this.drawBetween({ x: 0, y: 0 }, { x, y }, width, height, cursorColor);
    }

    drawBetween(from: Vector, to: Vector, width: number, height: number, color: string | number) {
        this.clear();
        const start = mathToScreen(from.x, from.y, width, height);
        const end = mathToScreen(to.x, to.y, width, height);
        const dx = end.x - start.x;
        const dy = end.y - start.y;
        const length = Math.hypot(dx, dy);
        if (length < 1) return;

        this.moveTo(start.x, start.y);
        this.lineTo(end.x, end.y);
        this.stroke({ color, width: 3 });

        const angle = Math.atan2(dy, dx);
        const head = Math.min(12, length * 0.4);
        this.moveTo(end.x, end.y);
        this.lineTo(end.x - head * Math.cos(angle - Math.PI / 6),
                    end.y - head * Math.sin(angle - Math.PI / 6));
        this.lineTo(end.x - head * Math.cos(angle + Math.PI / 6),
                    end.y - head * Math.sin(angle + Math.PI / 6));
        this.closePath();
        this.fill(color);
    }
}
