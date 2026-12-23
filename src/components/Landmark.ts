import { Container, Graphics, Rectangle, Text } from "pixi.js";

export class Landmark extends Container {
    private marker = new Graphics();

    private landmarkLabel = new Text({
        text: "",
        style: {
            fontFamily: "Arial",
            fontSize: 14,
            fill: 0xffffff,
        },
    });

    constructor(private title: string) {
        super();

        this.landmarkLabel.text = title;

        this.landmarkLabel.position.set(14, -10);

        this.addChild(this.marker, this.landmarkLabel);

        this.eventMode = "none";
        this.on("pointerover", () => {
            this.drawMarker(true);
            this.landmarkLabel.style.fill = 0xffcc66;
        });
        this.on("pointerout", () => {
            this.drawMarker(false);
            this.landmarkLabel.style.fill = 0xffffff;
        });
        this.drawMarker(false);
    }

    setTimelineLabel(caption?: string, compact = false) {
        this.landmarkLabel.visible = true;
        this.landmarkLabel.text = caption
            ? compact ? this.title : `${this.title}\n${caption}`
            : this.title;
        this.landmarkLabel.anchor.set(caption ? 0.5 : 0, 0);
        this.landmarkLabel.position.set(caption ? 0 : 14, caption ? 14 : -10);
        this.landmarkLabel.style.fontSize = caption ? (compact ? 10 : 12) : 14;
        const labelWidth = this.landmarkLabel.width;
        const labelHeight = this.landmarkLabel.height;
        this.hitArea = new Rectangle(
            -Math.max(18, labelWidth / 2 + 4), -18,
            Math.max(36, labelWidth + 8), 36 + labelHeight,
        );
        this.eventMode = caption ? "static" : "none";
        this.cursor = caption ? "pointer" : "default";
        if (!caption) {
            this.drawMarker(false);
            this.landmarkLabel.style.fill = 0xffffff;
        }
    }

    getLabelSize() {
        return { width: this.landmarkLabel.width, height: this.landmarkLabel.height };
    }

    placeTimelineLabel(box: { x: number; y: number; width: number; height: number } | null) {
        this.landmarkLabel.visible = box !== null;
        this.landmarkLabel.anchor.set(0);
        if (!box) {
            this.hitArea = new Rectangle(-18, -18, 36, 36);
            return;
        }
        const x = box.x - this.x;
        const y = box.y - this.y;
        this.landmarkLabel.position.set(x, y);
        const left = Math.min(-18, x);
        const top = Math.min(-18, y);
        this.hitArea = new Rectangle(left, top,
            Math.max(18, x + box.width) - left,
            Math.max(18, y + box.height) - top);
    }

    drawMarker(active: boolean) {
        this.marker.clear();

        const color = active ? 0xffcc66 : 0x6699ff;

        this.marker
            .circle(0, 0, active ? 12 : 9)
            .stroke({
                color,
                width: 1.5,
                alpha: 0.8,
            });

        this.marker
            .circle(0, 0, 4)
            .fill(color);
    }
}