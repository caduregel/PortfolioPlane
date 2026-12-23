import { Container, Graphics } from "pixi.js";
import { Grid } from "../components/Grid";
import { Axes } from "../components/Axes";
import { VectorGraphic } from "../components/VectorGraphic";
import { Landmark } from "../components/Landmark";
import { landmarks } from "../content/landmarks";
import { type Matrix, type TimelineLayout } from "../math/matrix";
import { addVectors, scaleVector, transformVector, type Vector } from "../math/vector";
import { mathToScreen } from "../math/coordinates";
import { UNIT, cursorColor, landmarkColor } from "../config";
import { placeTimelineLabel, type Box } from "./labelPlacement";
import type { AdditionPreview } from "../controllers/VectorController";

export type SceneMode = "world" | "reference" | "timeline" | "personal";

export class CoordinateScene extends Container {
  private grid = new Grid();
  private axes = new Axes();
  private timelineLine = new Graphics();
  private cursorVector = new VectorGraphic();
  private additionVector = new VectorGraphic();
  private referenceVector = new VectorGraphic();
  private targetRing = new Graphics();
  private mode: SceneMode = "world";
  private target: Vector | null = null;
  private showingTimeline = false;
  private timelineAmount = 0;
  private compactLabels = false;
  private markers = landmarks.map((landmark) => ({
    data: landmark, graphic: new Landmark(landmark.title), active: false,
  }));

  constructor(onOpenLandmark: (id: string) => void) {
    super();
    this.addChild(this.grid, this.axes, this.timelineLine, this.targetRing);
    for (const marker of this.markers) {
      this.addChild(marker.graphic);
      marker.graphic.on("pointertap", () => onOpenLandmark(marker.data.id));
    }
    this.addChild(this.cursorVector, this.additionVector, this.referenceVector);
  }

  setGuideLayout(mode: SceneMode, target: Vector | null = null) {
    this.mode = mode;
    this.target = target;
  }

  draw(width: number, height: number, matrix: Matrix, vector: Vector, preview: AdditionPreview | null = null, layout: TimelineLayout = { amount: 0, direction: null }) {
    this.grid.draw(width, height, matrix);
    this.axes.draw(width, height, matrix);

    this.timelineAmount = layout.amount;
    const direction = layout.direction;
    const timeline = layout.amount > 0 && direction !== null;
    const compact = width < 700;
    if (timeline !== this.showingTimeline || compact !== this.compactLabels) {
      this.showingTimeline = timeline;
      this.compactLabels = compact;
      for (const { data, graphic } of this.markers) {
        graphic.setTimelineLabel(timeline ? data.timelineLabel : undefined, compact);
      }
    }

    this.timelineLine.clear();
    if (direction) {
      const extent = Math.hypot(width, height) / 50;
      const start = mathToScreen(-direction.x * extent, -direction.y * extent, width, height);
      const end = mathToScreen(direction.x * extent, direction.y * extent, width, height);
      this.timelineLine.moveTo(start.x, start.y).lineTo(end.x, end.y)
        .stroke({ color: 0xffcc66, width: 2, alpha: 0.8 * layout.amount });
    }

    this.positionLandmarks(width, height, matrix, layout);
    this.drawCursor(width, height, matrix, vector, preview);
  }

  private positionLandmarks(width: number, height: number, matrix: Matrix, layout: TimelineLayout) {
    const { direction, amount } = layout;
    // Spread slots along the image line, keeping labels inside the viewport.
    const halfSlots = Math.max(1, (this.markers.length - 1) / 2);
    const horizontalLimit = direction && Math.abs(direction.x) > 1e-8
      ? Math.max(0, width / 2 - 90) / Math.abs(direction.x) : Infinity;
    const verticalLimit = direction && Math.abs(direction.y) > 1e-8
      ? Math.max(0, height / 2 - 60) / Math.abs(direction.y) : Infinity;
    const spacing = Math.min(3.2, horizontalLimit / (halfSlots * UNIT), verticalLimit / (halfSlots * UNIT));
    const occupied: Box[] = [];
    for (const [index, { data, graphic }] of this.markers.entries()) {
      // Assign timeline slots in content order. The matrix determines the line's direction.
      const distance = (index - (this.markers.length - 1) / 2) * spacing;
      const original = this.mode === "reference" ? data.position : transformVector(matrix, data.position);
      const slot = direction
        ? { x: direction.x * distance, y: direction.y * distance }
        : original;
      const p = {
        x: original.x + (slot.x - original.x) * amount,
        y: original.y + (slot.y - original.y) * amount,
      };
      const screen = mathToScreen(p.x, p.y, width, height);
      graphic.position.set(screen.x, screen.y);
      // The zero matrix pulls every marker to the origin before the portal opens.
      const magnitude = Math.max(Math.abs(matrix.a), Math.abs(matrix.b), Math.abs(matrix.c), Math.abs(matrix.d));
      graphic.alpha = this.mode === "reference" ? 1 : Math.min(1, magnitude / 0.15);
      graphic.eventMode = graphic.alpha < 0.05 ? "none" : direction ? "static" : "none";
      if (direction && amount > 0) {
        const final = mathToScreen(slot.x, slot.y, width, height);
        occupied.push({ x: final.x - 16, y: final.y - 16, width: 32, height: 32 });
      }
    }
    if (direction && amount > 0) {
      for (const [index, { graphic }] of this.markers.entries()) {
        const distance = (index - (this.markers.length - 1) / 2) * spacing;
        const final = mathToScreen(direction.x * distance, direction.y * distance, width, height);
        const box = placeTimelineLabel(final, graphic.getLabelSize(), width, height, direction, occupied);
        if (box) {
          occupied.push(box);
          // Interpolate the label offset along with the marker.
          const x = graphic.x + 14 + (box.x - final.x - 14) * amount;
          const y = graphic.y - 10 + (box.y - final.y + 10) * amount;
          graphic.placeTimelineLabel({ ...box, x, y });
        } else graphic.placeTimelineLabel(null);
      }
    }
  }

  drawCursor(width: number, height: number, matrix: Matrix, vector: Vector, preview: AdditionPreview | null = null) {
    const displayed = transformVector(matrix, vector);
    this.cursorVector.visible = this.timelineAmount < 1;
    this.additionVector.clear();
    this.referenceVector.clear();
    this.cursorVector.alpha = 1 - this.timelineAmount;
    this.additionVector.alpha = 1;
    this.referenceVector.alpha = 1;
    if (preview && !this.showingTimeline) {
      // Keep the live vector morphing from v to v + u throughout the animation.
      this.cursorVector.draw(displayed.x, displayed.y, width, height);

      // Show u sliding to the original tip of v as a visual reference.
      const slide = Math.min(1, preview.progress / 0.75);
      const fade = Math.max(0, (preview.progress - 0.75) / 0.25);
      const tail = scaleVector(preview.start, slide);
      const head = addVectors(tail, preview.addition);
      const base = transformVector(matrix, preview.start);
      this.referenceVector.drawBetween({ x: 0, y: 0 }, base, width, height, cursorColor);
      this.additionVector.drawBetween(
        transformVector(matrix, tail), transformVector(matrix, head),
        width, height, landmarkColor,
      );
      this.referenceVector.alpha = 0.35 * (1 - fade);
      this.additionVector.alpha = 1 - fade;
    } else {
      this.cursorVector.draw(displayed.x, displayed.y, width, height);
    }
    this.additionVector.visible = this.timelineAmount < 1;
    this.referenceVector.visible = this.timelineAmount < 1;
    this.targetRing.clear();
    if (this.target && this.mode === "reference" && !this.showingTimeline) {
      const p = mathToScreen(this.target.x, this.target.y, width, height);
      this.targetRing.circle(p.x, p.y, 16).stroke({ color: 0xffcc66, width: 2, alpha: 0.9 });
    }
    for (const marker of this.markers) {
      const position = this.mode === "reference"
        ? marker.data.position : transformVector(matrix, marker.data.position);
      const active = !this.showingTimeline &&
        Math.hypot(displayed.x - position.x, displayed.y - position.y) <= marker.data.radius;
      if (active !== marker.active) {
        marker.active = active;
        marker.graphic.drawMarker(active);
      }
    }
  }
}
