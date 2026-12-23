import { GuidePanel, type GuideInput } from "../ui/GuidePanel";
import { guideSteps } from "../content/guideSteps";
import { landmarks } from "../content/landmarks";
import type { VectorController } from "./VectorController";
import type { MatrixController } from "./MatrixController";
import type { Vector } from "../math/vector";
import { transformVector } from "../math/vector";
import { determinant, lineDirection, type Matrix } from "../math/matrix";
import type { SceneMode } from "../scene/CoordinateScene";

const near = (a: Vector, b: Vector) => Math.hypot(a.x - b.x, a.y - b.y) < 0.000001;
const format = (v: Vector) => `(${Number(v.x.toFixed(3))}, ${Number(v.y.toFixed(3))})`;

export class GuidedController {
  private panel: GuidePanel;
  private index = 0;
  private completed = false;
  private active = false;
  private moving = false;
  private run = 0;

  constructor(
    private vectors: VectorController,
    private matrices: MatrixController,
    private layout: (mode: SceneMode, target?: Vector) => void,
    private onDetails: (id: string) => void,
    private onExit: (finished: boolean) => void,
  ) {
    this.panel = new GuidePanel(
      (values) => this.act(values),
      () => this.stop(false),
      () => {
        const id = guideSteps[this.index]?.landmarkId;
        if (this.completed && id) this.onDetails(id);
      },
    );
  }

  start() {
    this.run++;
    this.index = 0;
    this.active = true;
    this.moving = false;
    this.matrices.set({ a: 1, b: 0, c: 0, d: 1 });
    this.vectors.set({ x: 1, y: 1 });
    this.showStep();
  }

  stop(finished = false) {
    this.run++;
    this.active = false;
    this.moving = false;
    this.vectors.set(this.vectors.value);
    this.matrices.set(this.matrices.value);
    this.panel.hide();
    this.onExit(finished);
  }

  private showStep() {
    const step = guideSteps[this.index];
    this.completed = false;
    this.moving = false;
    if (step.kind === "timeline") {
      // Start the projection demonstration in its own coordinate layout.
      this.matrices.set({ a: 1, b: 0, c: 0, d: 1 });
      this.vectors.set({ x: 0, y: 0 });
      this.layout("timeline");
    } else {
      this.layout("reference", step.target);
    }
    const v = this.vectors.value;
    const delta = step.target ? { x: step.target.x - v.x, y: step.target.y - v.y } : { x: 0, y: 0 };
    const equation = step.kind === "origin" ? "A = [[0, 0], [0, 0]] · A v = (0, 0)"
      : step.kind === "timeline" ? "A = [[a, b], [c, d]] · det(A) = 0"
      : step.kind === "matrix" ? `A · ${format(v)} = ${format(step.target!)}`
      : step.kind === "scale" ? `k · ${format(v)} = ${format(step.target!)}`
      : step.kind === "suggested" ? `${format(v)} + ${format(delta)} = ${format(step.target!)}`
      : `${format(v)} + u = ${format(step.target!)}`;
    const hint = step.kind === "addition" ? `Subtract your current vector from the target. Try u = ${format(delta)}.`
      : step.kind === "scale" ? "Use k = -1 to reverse both coordinates."
      : step.kind === "origin" ? "Set all four entries to zero."
      : step.kind === "matrix" ? "One solution is a = 0, b = -1, c = 1, d = 0.5. This sends (2, -2) to (2, 1)."
      : "Try a = 1, b = 0, c = 0, d = 0. Any rank-one matrix reveals the timeline.";
    this.panel.showStep(step, this.index, guideSteps.length, equation, hint);
  }

  private act(values: GuideInput) {
    if (!this.active || this.moving) return;
    if (this.completed) {
      this.index++;
      if (this.index === guideSteps.length) this.stop(true);
      else this.showStep();
      return;
    }
    const step = guideSteps[this.index];
    const v = this.vectors.value;
    let destination: Vector | null = null;
    let matrix: Matrix | null = null;
    if (step.kind === "suggested") destination = step.target!;
    if (step.kind === "addition") destination = { x: v.x + values.x, y: v.y + values.y };
    if (step.kind === "scale") destination = { x: v.x * values.k, y: v.y * values.k };
    if (step.kind === "matrix" || step.kind === "timeline" || step.kind === "origin") {
      matrix = { a: values.a, b: values.b, c: values.c, d: values.d };
      if (step.kind === "origin") {
        if (Object.values(matrix).some((entry) => Math.abs(entry) > 1e-8)) {
          this.panel.message("Set all four entries to zero to collapse the plane to the origin.");
          return;
        }
        matrix = { a: 0, b: 0, c: 0, d: 0 };
      } else if (step.kind === "timeline") {
        if (!lineDirection(matrix)) {
          this.panel.message("Choose a nonzero matrix with determinant zero. Try the hint for an example.");
          return;
        }
      } else {
        if (Math.abs(determinant(matrix)) < 1e-6) {
          this.panel.message("Use an invertible matrix for this step. The projection comes next.");
          return;
        }
        destination = transformVector(matrix, v);
      }
    }
    if (step.kind !== "timeline" && step.kind !== "origin" && (!destination || !near(destination, step.target!))) {
      this.panel.message("That operation misses the target. Try again or show the hint.");
      return;
    }
    this.moving = true;
    this.panel.setBusy(true);
    this.panel.message("");
    const run = this.run;
    const complete = () => {
      if (!this.active || this.run !== run) return;
      this.moving = false;
      this.completed = true;
      const landmark = landmarks.find((item) => item.id === step.landmarkId);
      if (step.kind === "origin") this.layout("personal");
      this.panel.showComplete(
        step.kind === "origin" ? "A new space opens" : step.kind === "timeline" ? "Timeline revealed" : landmark ? `${landmark.title} reached` : "Objective complete",
        step.kind === "origin" ? "The origin is Leiden, my home base. Explore the people, sports and music that shape my life beyond work."
          : step.kind === "timeline" ? "The matrix collapses the plane onto a line. Portfolio markers automatically align along its image."
          : landmark?.description ?? "You reached the target using the requested operation.",
        this.index === guideSteps.length - 1,
        Boolean(landmark),
      );
    };
    if (matrix) this.matrices.apply(matrix, complete);
    else if (destination && (step.kind === "suggested" || step.kind === "addition")) {
      this.vectors.add({ x: destination.x - v.x, y: destination.y - v.y }, complete);
    } else if (destination) this.vectors.goTo(destination, complete);
  }
}
