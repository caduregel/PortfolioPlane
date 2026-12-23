import { Container } from "pixi.js";
import { Grid } from "../components/Grid";
import { Axes } from "../components/Axes";
import { VectorGraphic } from "../components/VectorGraphic";
import { Landmark } from "../components/Landmark";
import { landmarks } from "../content/landmarks";
import type { Matrix } from "../math/matrix";
import { transformVector, type Vector } from "../math/vector";
import { mathToScreen } from "../math/coordinates";

export class CoordinateScene extends Container {
  private grid = new Grid();
  private axes = new Axes();
  private cursorVector = new VectorGraphic();
  private markers = landmarks.map((landmark) => ({
    data: landmark,
    graphic: new Landmark(landmark.title),
    active: false,
  }));

  constructor() {
    super();
    this.addChild(this.grid, this.axes);
    for (const marker of this.markers) this.addChild(marker.graphic);
    this.addChild(this.cursorVector);
  }

  draw(width: number, height: number, matrix: Matrix, vector: Vector) {
    this.grid.draw(width, height, matrix);
    this.axes.draw(width, height, matrix);
    for (const { data, graphic } of this.markers) {
      const p = transformVector(matrix, data.position);
      const screen = mathToScreen(p.x, p.y, width, height);
      graphic.position.set(screen.x, screen.y);
    }
    this.drawCursor(width, height, matrix, vector);
  }

  drawCursor(width: number, height: number, matrix: Matrix, vector: Vector) {
    const displayed = transformVector(matrix, vector);
    this.cursorVector.draw(displayed.x, displayed.y, width, height);
    for (const marker of this.markers) {
      const active = Math.hypot(
        vector.x - marker.data.position.x,
        vector.y - marker.data.position.y
      ) <= marker.data.radius;
      if (active !== marker.active) {
        marker.active = active;
        marker.graphic.drawMarker(active);
      }
    }
  }
}
