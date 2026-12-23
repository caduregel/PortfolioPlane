import { GuidePanel } from "../ui/GuidePanel";
import { guideSteps } from "../content/guideSteps";
import { landmarks } from "../content/landmarks";
import type { VectorController } from "./VectorController";
import type { Vector } from "../math/vector";

export class GuidedController {
  private panel: GuidePanel;
  private stepIndex = 0;
  private completed = false;
  private active = false;
  private moving = false;

  constructor(
    private vectorController: VectorController,
    private onDetails: (id: string) => void,
    private onExit: () => void,
  ) {
    this.panel = new GuidePanel(
      () => this.handleAction(),
      () => this.stop(),
      () => {
        if (this.active && this.completed) {
          this.onDetails(guideSteps[this.stepIndex].landmarkId);
        }
      },
    );
  }

  start() {
    this.stepIndex = 0;
    this.completed = false;
    this.moving = false;
    this.active = true;
    this.showStep();
  }

  stop() {
    this.active = false;
    this.moving = false;
    this.panel.hide();
    this.onExit();
  }

  private getTarget(): Vector {
    const id = guideSteps[this.stepIndex].landmarkId;
    const landmark = landmarks.find((item) => item.id === id);
    if (!landmark) throw new Error(`Unknown landmark: ${id}`);
    return landmark.position;
  }

  private getRequiredAddition(): Vector {
    const target = this.getTarget();
    const current = this.vectorController.value;
    return { x: target.x - current.x, y: target.y - current.y };
  }

  private showStep() {
    const step = guideSteps[this.stepIndex];
    this.completed = false;
    this.moving = false;
    this.panel.update({
      step: this.stepIndex + 1,
      total: guideSteps.length,
      title: step.title,
      description: step.description,
      current: this.vectorController.value,
      addition: this.getRequiredAddition(),
      complete: false,
      finalStep: this.stepIndex === guideSteps.length - 1,
    });
    this.panel.setBusy(false);
    this.panel.show();
  }

  private handleAction() {
    if (!this.active || this.moving) return;
    if (this.completed) {
      this.stepIndex++;
      if (this.stepIndex >= guideSteps.length) this.stop();
      else this.showStep();
      return;
    }

    const addition = this.getRequiredAddition();
    this.moving = true;
    this.panel.setBusy(true);
    this.vectorController.add(addition);
  }

  checkArrival() {
    if (!this.active || !this.moving || this.completed) return;
    const current = this.vectorController.value;
    const target = this.getTarget();
    if (Math.hypot(current.x - target.x, current.y - target.y) > 0.000001) return;

    this.completed = true;
    this.moving = false;
    this.panel.setBusy(false);
    const landmark = landmarks.find(
      (item) => item.id === guideSteps[this.stepIndex].landmarkId,
    )!;
    this.panel.update({
      step: this.stepIndex + 1,
      total: guideSteps.length,
      title: `${landmark.title} reached`,
      description: landmark.description,
      current,
      addition: { x: 0, y: 0 },
      complete: true,
      finalStep: this.stepIndex === guideSteps.length - 1,
    });
  }
}
