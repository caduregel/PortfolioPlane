import { Graphics, Text } from "pixi.js";
import { bgColor } from "../config";
import { type Matrix } from "../math/matrix";
import { mathToScreen } from "../math/coordinates";
import { transformVector } from "../math/vector";


export class Axes extends Graphics {
    private xLabel = new Text({
        text: "x",
        style: {
            fontFamily: "Arial",
            fontSize: 18,
            fill: 0xffffff,
        },
    });

    private yLabel = new Text({
        text: "y",
        style: {
            fontFamily: "Arial",
            fontSize: 18,
            fill: 0xffffff,
        },
    });

    constructor() {
        super();
        this.addChild(this.xLabel, this.yLabel);
    }

    draw(width: number, height: number, matrix: Matrix) {
        this.clear();

        const drawLine = (
            start: { x: number; y: number },
            end: { x: number; y: number }
        ) => {
            const p1 = transformVector(matrix, start);
            const p2 = transformVector(matrix, end);

            const s1 = mathToScreen(p1.x, p1.y, width, height);
            const s2 = mathToScreen(p2.x, p2.y, width, height);

            this.moveTo(s1.x, s1.y);
            this.lineTo(s2.x, s2.y);
        };

        const extent = 100;

        // X-axis
        drawLine(
            { x: -extent, y: 0 },
            { x: extent, y: 0 }
        );

        // Y-axis
        drawLine(
            { x: 0, y: -extent },
            { x: 0, y: extent }
        );

        this.stroke({
            color: 0xffffff,
            width: 2,
            alpha: 0.9,
        });

        const cx = width / 2;
        const cy = height / 2;

        // Circle with outline for the origin
        this.circle(cx, cy, 4.5).fill({ color: 0xffffff });
        this.circle(cx, cy, 3).fill({ color: bgColor });

        // labels for x and y axis
        const xDirection = transformVector(matrix, { x: 1, y: 0 });
        const yDirection = transformVector(matrix, { x: 0, y: 1 });

        const xPosition = mathToScreen(
            xDirection.x * 5,
            xDirection.y * 5,
            width,
            height
        );

        const yPosition = mathToScreen(
            -yDirection.x * 5,
            -yDirection.y * 5,
            width,
            height
        );

        this.xLabel.position.set(xPosition.x + 8, xPosition.y + 8);
        this.yLabel.position.set(yPosition.x + 8, yPosition.y + 8);

        this.xLabel.visible = Math.hypot(xDirection.x, xDirection.y) > 1e-8;
        this.yLabel.visible = Math.hypot(yDirection.x, yDirection.y) > 1e-8;
    }
}