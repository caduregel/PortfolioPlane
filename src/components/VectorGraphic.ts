import { Graphics } from "pixi.js";
import { mathToScreen } from "../math/coordinates";
import { cursorColor } from "../config";

export class VectorGraphic extends Graphics {
    draw(
        x: number,
        y: number,
        width: number,
        height: number
    ) {
        this.clear();

        const start = mathToScreen(0, 0, width, height);
        const end = mathToScreen(x, y, width, height);

        const dx = end.x - start.x;
        const dy = end.y - start.y;
        const length = Math.hypot(dx, dy);

        if (length < 1) return;

        const color = cursorColor;

        // Vector shaft
        this.moveTo(start.x, start.y);
        this.lineTo(end.x, end.y);
        this.stroke({ color, width: 3 });

        // Arrowhead
        const angle = Math.atan2(dy, dx);
        const head = Math.min(12, length * 0.4);

        this.moveTo(end.x, end.y);
        this.lineTo(
            end.x - head * Math.cos(angle - Math.PI / 6),
            end.y - head * Math.sin(angle - Math.PI / 6)
        );
        this.lineTo(
            end.x - head * Math.cos(angle + Math.PI / 6),
            end.y - head * Math.sin(angle + Math.PI / 6)
        );
        this.closePath();
        this.fill(color);
    }
}