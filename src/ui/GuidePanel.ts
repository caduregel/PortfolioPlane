export type GuidePanelContent = {
    step: number;
    total: number;

    title: string;
    description: string;

    current: { x: number; y: number };
    addition: { x: number; y: number };

    complete: boolean;
    finalStep: boolean;
};

export class GuidePanel {
    private element: HTMLElement;
    
    constructor(
        onAction: () => void,
        onClose: () => void,
        onDetails: () => void
    ) {
        this.element = document.createElement("section");

        this.element.className = "guide-panel";

        this.element.innerHTML = `
            <div class="guide-header">
                <span class="guide-eyebrow">
                    GUIDED EXPLORATION
                </span>

                <span class="guide-progress"></span>

                <button class="guide-close"
                        aria-label="Close guided exploration">
                    ×
                </button>
            </div>

            <h2 class="guide-title"></h2>

            <p class="guide-description"></p>

            <div class="guide-equation"></div>

            <button class="guide-details" hidden>View portfolio details</button>

            <button class="guide-action"></button>

            <div class="guide-status"
                 role="status"
                 aria-live="polite"></div>
        `;

        this.element
            .querySelector(".guide-action")!
            .addEventListener("click", onAction);

        this.element
            .querySelector(".guide-close")!
            .addEventListener("click", onClose);

        this.element.querySelector(".guide-details")!
            .addEventListener("click", onDetails);

        document.body.appendChild(this.element);

        this.hide();
    }

    update(content: GuidePanelContent) {
        this.element.querySelector(".guide-progress")!
            .textContent =
            `${content.step} / ${content.total}`;

        this.element.querySelector(".guide-title")!
            .textContent = content.title;

        this.element.querySelector(".guide-description")!
            .textContent = content.description;

        const format = (v: { x: number; y: number }) =>
            `(${Number(v.x.toFixed(2))}, ${Number(v.y.toFixed(2))})`;

        this.element.querySelector(".guide-equation")!
            .textContent = content.complete
                ? "Landmark reached"
                : `${format(content.current)} + ${format(content.addition)}`;

        const button =
            this.element.querySelector<HTMLButtonElement>(
                ".guide-action"
            )!;

        button.textContent = content.complete
            ? content.finalStep
                ? "Finish exploration"
                : "Next objective →"
            : "Apply addition →";

        this.element.querySelector<HTMLButtonElement>(".guide-details")!.hidden = !content.complete;

        this.element.classList.toggle(
            "is-complete",
            content.complete
        );

        this.element.querySelector(".guide-status")!
            .textContent = content.complete
                ? "Objective complete"
                : "";
    }

    setBusy(busy: boolean) {
        this.element.querySelector<HTMLButtonElement>(
            ".guide-action"
        )!.disabled = busy;
    }

    show() {
        this.element.hidden = false;
    }

    hide() {
        this.element.hidden = true;
    }

    destroy() {
        this.element.remove();
    }
}