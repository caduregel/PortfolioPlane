import { Container, Graphics, Text } from "pixi.js";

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

    constructor(title: string) {
        super();

        this.landmarkLabel.text = title;

        this.landmarkLabel.position.set(14, -10);

        this.addChild(this.marker, this.landmarkLabel);

        this.drawMarker(false);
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