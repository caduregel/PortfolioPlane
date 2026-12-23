export type ExplorationMode =
    | "guided"
    | "free"
    | "direct";

export class LandingScreen {
    private dialog: HTMLDialogElement;

    constructor(
        private onSelect: (mode: ExplorationMode) => void
    ) {
        this.dialog = document.createElement("dialog");

        this.dialog.className = "landing-screen";

        this.dialog.innerHTML = `
            <div class="landing-content">

                <div class="landing-symbol">
                    ℝ²
                </div>

                <div class="landing-heading">
                    <span class="landing-eyebrow">
                        LIAM NEHORAY · INTERACTIVE PORTFOLIO
                    </span>

                    <h1>Mathematics meets software</h1>

                    <p>
                        I’m Liam, a software developer and mathematics student at Leiden University. Explore my projects and professional experience through linear algebra!
                    </p>
                </div>

                <div class="landing-options">

                    <button class="mode-card recommended"
                            data-mode="guided">

                        <span class="mode-number">01</span>

                        <span class="mode-content">
                        <div>
                        </div>
                            <strong>
                                Guided mathematical exploration
                            </strong>
                            <small>
                                Discover my work through guided
                                linear algebra interactions.
                            </small>
                        </span>

                        <span class="mode-arrow">→</span>
                    </button>

                    <button class="mode-card"
                            data-mode="free">

                        <span class="mode-number">02</span>

                        <span class="mode-content">
                            <strong>
                                Free mathematical exploration
                            </strong>

                            <small>
                                Travel with a vector ∈ ℝ² by scaling or adding vectors, or applying a matrix to the coordinate plane.
                            </small>
                        </span>

                        <span class="mode-arrow">→</span>
                    </button>

                    <button class="mode-card"
                            data-mode="direct">

                        <span class="mode-number">03</span>

                        <span class="mode-content">
                            <strong>Direct navigation</strong>

                            <small>
                                Browse projects and experience directly.
                            </small>
                        </span>

                        <span class="mode-arrow">→</span>
                    </button>

                </div>
                <div class="landing-links">
                    <a href="mailto:liam@nehoray.net">Contact</a>
                    <a href="https://github.com/caduregel">GitHub</a>
                    <a href="https://www.linkedin.com/in/liam-nehoray-4a9b37321/">LinkedIn</a>
                </div>
            </div>
        `;

        this.dialog
            .querySelectorAll<HTMLButtonElement>("[data-mode]")
            .forEach((button) => {
                button.addEventListener("click", () => {
                    const mode =
                        button.dataset.mode as ExplorationMode;

                    this.close();

                    this.onSelect(mode);
                });
            });

        document.body.appendChild(this.dialog);
    }

    open(finished = false) {
        this.dialog.querySelector("h1")!.textContent = finished
            ? "Choose your next exploration"
            : "Mathematics meets software";
        this.dialog.querySelector(".landing-heading p")!.textContent = finished
            ? "Guide complete. Continue with the coordinate plane or browse the portfolio directly."
            : "I’m Liam, a software developer and mathematics student at Leiden University. Explore my projects and professional experience through a coordinate plane.";
        this.dialog.showModal();
    }

    close() {
        this.dialog.close();
    }

    destroy() {
        this.dialog.remove();
    }
}