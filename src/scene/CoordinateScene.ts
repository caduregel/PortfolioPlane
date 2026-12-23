import { Container } from "pixi.js";
import { Grid } from "../components/Grid";
import { Axes } from "../components/Axes";
import {
    type Matrix,
} from "../math/matrix";
import { Vector } from "../components/Vector";
import { type Vector as WorldVector } from "../components/Vector"
import { transformVector } from "../math/vector";

export class CoordinateScene extends Container {
    private grid = new Grid();
    private axes = new Axes();
    private cursorVector = new Vector();

    constructor() {
        super();

        this.addChild(
            this.grid,
            this.axes,
            this.cursorVector
        );
    }

    draw(
        width: number,
        height: number,
        matrix: Matrix,
        vector: WorldVector
    ) {
        this.grid.draw(width, height, matrix);
        this.axes.draw(width, height, matrix);

        this.drawCursor(width, height, matrix, vector);
    }

    drawCursor(
        width: number,
        height: number,
        matrix: Matrix,
        vector: WorldVector
    ) {
        const displayed = transformVector(matrix, vector);

        this.cursorVector.draw(
            displayed.x,
            displayed.y,
            width,
            height
        );
    }
}