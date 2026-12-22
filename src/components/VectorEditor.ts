import type { Vector } from "../math/matrix";

export class VectorEditor {
    private element: HTMLDivElement;
    private output: HTMLSpanElement;

    constructor(
        onScale: (scalar: number) => void,
        onAdd: (vector: Vector) => void,
        onReset: () => void
    ) {
        this.element = document.createElement("div");
        this.element.className = "vector-editor";

        this.element.innerHTML = `
            <h3>Vector editor</h3>

            <p>Current vector <span class="coordinates"></span></p>

            <div class="operation">
                <label>Scale by</label>
                <input class="scalar" type="number" step="any"
                    value="2" aria-label="Scalar">
                <button class="scale">Scale</button>
            </div>

            <div class="operation">
                <label>Add vector</label>
                <input class="add-x" type="number" step="any"
                    value="1" aria-label="Vector x">
                <input class="add-y" type="number" step="any"
                    value="0" aria-label="Vector y">
                <button class="add">Add</button>
            </div>

            <button class="reset">Reset vector</button>
        `;

        const read = (selector: string) =>
            this.element.querySelector<HTMLInputElement>(selector)!.valueAsNumber;

        this.output = this.element.querySelector(".coordinates")!;

        this.element.querySelector(".scale")!.addEventListener("click", () => {
            const scalar = read(".scalar");

            if (Number.isFinite(scalar)) {
                onScale(scalar);
            }
        });

        this.element.querySelector(".add")!.addEventListener("click", () => {
            const x = read(".add-x");
            const y = read(".add-y");

            if (Number.isFinite(x) && Number.isFinite(y)) {
                onAdd({ x, y });
            }
        });

        this.element.querySelector(".reset")!.addEventListener("click", onReset);

        document.body.appendChild(this.element);
    }

    update(vector: Vector) {
        this.output.textContent =
            `(${vector.x.toFixed(2)}, ${vector.y.toFixed(2)})`;
    }
}