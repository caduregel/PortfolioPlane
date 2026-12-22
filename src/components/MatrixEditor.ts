import { type Matrix, IDENTITY } from "../math/matrix";

export class MatrixEditor {
    private element: HTMLDivElement;

    constructor(onApply: (matrix: Matrix) => void) {
        this.element = document.createElement("div");
        this.element.className = "matrix-editor";

        this.element.innerHTML = `
            <h3>Transformation matrix</h3>

            <div class="matrix">
                <input type="number" step="any" name="a" value="1" aria-label="Matrix a">
                <input type="number" step="any" name="b" value="0" aria-label="Matrix b">
                <input type="number" step="any" name="c" value="0" aria-label="Matrix c">
                <input type="number" step="any" name="d" value="1" aria-label="Matrix d">
            </div>

            <div class="matrix-buttons">
                <button class="apply">Apply</button>
                <button class="reset">Reset</button>
            </div>
        `;

        const read = (name: string): number =>
            this.element.querySelector<HTMLInputElement>(
                `[name="${name}"]`
            )!.valueAsNumber;

        this.element.querySelector(".apply")!
            .addEventListener("click", () => {
                const matrix: Matrix = {
                    a: read("a"),
                    b: read("b"),
                    c: read("c"),
                    d: read("d"),
                };

                if (!Object.values(matrix).every(Number.isFinite)) {
                    return;
                }

                onApply(matrix);
            });

        this.element.querySelector(".reset")!
            .addEventListener("click", () => {
                for (const key of ["a", "b", "c", "d"] as const) {
                    const input = this.element.querySelector<HTMLInputElement>(
                        `[name="${key}"]`
                    )!;

                    input.value = String(IDENTITY[key]);
                }

                onApply({ ...IDENTITY });
            });

        document.body.appendChild(this.element);
    }
}