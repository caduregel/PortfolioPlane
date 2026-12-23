import { Container, Graphics } from "pixi.js";
import { Grid } from "../components/Grid";
import { Axes } from "../components/Axes";
import { VectorGraphic } from "../components/VectorGraphic";
import { Landmark } from "../components/Landmark";
import { landmarks } from "../content/landmarks";
import { lineDirection, type Matrix } from "../math/matrix";
import { addVectors, scaleVector, transformVector, type Vector } from "../math/vector";
import { mathToScreen } from "../math/coordinates";
import { UNIT, cursorColor, landmarkColor } from "../config";
import { placeTimelineLabel, type Box } from "./labelPlacement";
import type { AdditionPreview } from "../controllers/VectorController";
import { easeInOutCubic } from "../animation/easing";

export type SceneMode = "world" | "reference" | "timeline";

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
  private compactLabels = false;
  private frame: { width: number; height: number; matrix: Matrix } | null = null;
  private layoutTransition: { start: number; positions: Vector[] } | null = null;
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

  draw(width: number, height: number, matrix: Matrix, vector: Vector, preview: AdditionPreview | null = null) {
    this.grid.draw(width, height, matrix);
    this.axes.draw(width, height, matrix);

    const direction = lineDirection(matrix);
    const timeline = direction !== null;
    const compact = width < 700;
    if (timeline !== this.showingTimeline) {
      this.layoutTransition = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? null
        : {
          start: performance.now(),
          positions: this.markers.map(({ graphic }) => ({ x: graphic.x, y: graphic.y })),
        };
    }
    this.frame = { width, height, matrix: { ...matrix } };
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
        .stroke({ color: 0xffcc66, width: 2, alpha: 0.8 });
    }

    this.positionLandmarks();
    this.drawCursor(width, height, matrix, vector, preview);
  }

  // Continue the layout animation after the matrix animation finishes.
  updateTransition() {
    if (this.layoutTransition) this.positionLandmarks();
  }

  private positionLandmarks() {
    if (!this.frame) return;
    const { width, height, matrix } = this.frame;
    const direction = lineDirection(matrix);
    const t = this.layoutTransition
      ? Math.min((performance.now() - this.layoutTransition.start) / 650, 1)
      : 1;
    const progress = easeInOutCubic(t);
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
      const p = direction
        ? { x: direction.x * distance, y: direction.y * distance }
        : this.mode === "reference" ? data.position : transformVector(matrix, data.position);
      const screen = mathToScreen(p.x, p.y, width, height);
      const start = this.layoutTransition?.positions[index];
      const position = start
        ? { x: start.x + (screen.x - start.x) * progress, y: start.y + (screen.y - start.y) * progress }
        : screen;
      graphic.position.set(position.x, position.y);
      if (direction) occupied.push({ x: position.x - 16, y: position.y - 16, width: 32, height: 32 });
    }
    if (direction) {
      for (const { graphic } of this.markers) {
        const box = placeTimelineLabel(
          { x: graphic.x, y: graphic.y }, graphic.getLabelSize(), width, height, direction, occupied,
        );
        graphic.placeTimelineLabel(box);
        if (box) occupied.push(box);
      }
    }
    if (t >= 1) this.layoutTransition = null;
  }

  drawCursor(width: number, height: number, matrix: Matrix, vector: Vector, preview: AdditionPreview | null = null) {
    const displayed = transformVector(matrix, vector);
    this.cursorVector.visible = !this.showingTimeline;
    this.additionVector.clear();
    this.referenceVector.clear();
    this.cursorVector.alpha = 1;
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
    this.additionVector.visible = !this.showingTimeline;
    this.referenceVector.visible = !this.showingTimeline;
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
