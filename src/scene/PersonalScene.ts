import { Container, Graphics, Text, Circle } from "pixi.js";
import { personalLandmarks } from "../content/personal";
import { easeInOutCubic } from "../animation/easing";

// A radial map centered on Leiden, with each orbit representing an interest.
export class PersonalScene extends Container {
  private decoration = new Graphics();
  private nodes = personalLandmarks.map((data) => {
    const node = new Container();
    const dot = new Graphics();
    const title = new Text({ text: data.title, style: { fontFamily: "Arial", fontSize: 17, fill: 0xeef1f7 } });
    const label = new Text({ text: data.label, style: { fontFamily: "Arial", fontSize: 12, fill: 0x9caec8 } });
    title.anchor.set(0.5, 0);
    label.anchor.set(0.5, 0);
    title.position.set(0, 17);
    label.position.set(0, 38);
    node.addChild(dot, title, label);
    node.eventMode = "static";
    node.cursor = "pointer";
    node.hitArea = new Circle(0, 12, Math.max(34, title.width / 2 + 8, label.width / 2 + 8));
    return { data, node, dot };
  });
  private viewWidth = 0;
  private viewHeight = 0;
  private progress = 1;
  private start = 0;
  private animating = false;

  constructor(onOpen: (id: string) => void) {
    super();
    this.visible = false;
    this.addChild(this.decoration);
    for (const { data, node, dot } of this.nodes) {
      this.addChild(node);
      const paint = (active: boolean) => {
        dot.clear().circle(0, 0, active ? 12 : 9).fill(active ? 0xffcc66 : 0x6699ff);
        dot.circle(0, 0, active ? 18 : 15).stroke({ color: 0x6699ff, width: 1.5, alpha: 0.7 });
      };
      paint(false);
      node.on("pointerover", () => paint(true));
      node.on("pointerout", () => paint(false));
      node.on("pointertap", () => onOpen(data.id));
    }
  }

  show() {
    this.visible = true;
    this.start = performance.now();
    this.progress = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0;
    this.animating = this.progress < 1;
    this.paint();
  }

  hide() { this.visible = false; this.animating = false; }

  resize(width: number, height: number) {
    this.viewWidth = width;
    this.viewHeight = height;
    if (this.visible) this.paint();
  }

  tick() {
    if (!this.visible || !this.animating) return;
    const t = Math.min((performance.now() - this.start) / 1000, 1);
    this.progress = easeInOutCubic(t);
    this.animating = t < 1;
    this.paint();
  }

  private paint() {
    const cx = this.viewWidth / 2, cy = this.viewHeight / 2;
    const radius = Math.max(45, Math.min(this.viewWidth / 2 - 95, this.viewHeight / 2 - 65, 230));
    const r = radius * this.progress;
    this.decoration.clear();
    for (const fraction of [0.45, 0.75, 1]) {
      this.decoration.circle(cx, cy, r * fraction).stroke({ color: 0x6699ff, width: 1, alpha: 0.16 * this.progress });
    }
    for (const [index, { data, node }] of this.nodes.entries()) {
      if (data.id === "leiden-home") {
        node.position.set(cx, cy);
        continue;
      }
      const angle = -Math.PI / 2 + (index - 1) * Math.PI / 2;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      this.decoration.moveTo(cx, cy).lineTo(x, y).stroke({ color: 0x6699ff, width: 1, alpha: 0.35 * this.progress });
      node.position.set(x, y);
      node.alpha = this.progress;
    }
  }
}
