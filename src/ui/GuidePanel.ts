import type { GuideStep } from "../content/guideSteps";

export type GuideInput = Record<string, number>;

export class GuidePanel {
  private element = document.createElement("section");

  constructor(
    private onAction: (values: GuideInput) => void,
    onClose: () => void,
    private onDetails: () => void,
  ) {
    this.element.className = "guide-panel";
    this.element.innerHTML = `
      <div class="guide-header">
        <span class="guide-eyebrow">GUIDED EXPLORATION</span>
        <span class="guide-progress"></span>
        <button class="guide-close" aria-label="Exit guide">×</button>
      </div>
      <h2 class="guide-title"></h2>
      <p class="guide-description"></p>
      <div class="guide-equation"></div>
      <form class="guide-inputs"></form>
      <button class="guide-hint" type="button">Show hint</button>
      <p class="guide-feedback" role="status" aria-live="polite"></p>
      <button class="guide-details" hidden>View portfolio details</button>
      <button class="guide-action" type="button"></button>
    `;
    this.element.querySelector(".guide-close")!.addEventListener("click", onClose);
    this.element.querySelector(".guide-action")!.addEventListener("click", () => this.submit());
    this.element.querySelector(".guide-inputs")!.addEventListener("submit", (event) => {
      event.preventDefault();
      this.submit();
    });
    this.element.querySelector(".guide-details")!.addEventListener("click", this.onDetails);
    document.body.appendChild(this.element);
    this.hide();
  }

  private submit() {
    const values: GuideInput = {};
    for (const input of this.element.querySelectorAll<HTMLInputElement>(".guide-inputs input")) {
      if (!Number.isFinite(input.valueAsNumber)) {
        this.message("Fill in every value first.");
        input.focus();
        return;
      }
      values[input.name] = input.valueAsNumber;
    }
    this.onAction(values);
  }

  showStep(step: GuideStep, index: number, total: number, equation: string, hint: string) {
    this.element.querySelector(".guide-progress")!.textContent = `${index + 1} / ${total}`;
    this.element.querySelector(".guide-title")!.textContent = step.title;
    this.element.querySelector(".guide-description")!.textContent = step.description;
    this.element.querySelector(".guide-equation")!.textContent = equation;
    const form = this.element.querySelector<HTMLFormElement>(".guide-inputs")!;
    form.replaceChildren();
    const fields = step.kind === "addition" ? ["x", "y"]
      : step.kind === "scale" ? ["k"]
      : step.kind === "matrix" || step.kind === "timeline" || step.kind === "origin" ? ["a", "b", "c", "d"] : [];
    form.classList.toggle("matrix-fields", fields.length === 4);
    for (const name of fields) {
      const label = document.createElement("label");
      label.textContent = name;
      const input = document.createElement("input");
      input.type = "number";
      input.step = "any";
      input.required = true;
      input.name = name;
      label.append(input);
      form.append(label);
    }
    const hintButton = this.element.querySelector<HTMLButtonElement>(".guide-hint")!;
    hintButton.hidden = fields.length === 0;
    hintButton.textContent = "Show hint";
    hintButton.onclick = () => {
      this.message(hint);
      hintButton.hidden = true;
    };
    this.element.querySelector<HTMLButtonElement>(".guide-details")!.hidden = true;
    this.element.querySelector(".guide-action")!.textContent =
      step.kind === "suggested" ? "Apply vector →" : "Apply →";
    this.element.classList.remove("is-complete");
    this.message("");
    this.setBusy(false);
    this.show();
  }

  showComplete(title: string, description: string, final: boolean, details: boolean) {
    this.element.querySelector(".guide-title")!.textContent = title;
    this.element.querySelector(".guide-description")!.textContent = description;
    this.element.querySelector(".guide-equation")!.textContent = "Objective complete";
    this.element.querySelector(".guide-inputs")!.replaceChildren();
    this.element.querySelector<HTMLButtonElement>(".guide-hint")!.hidden = true;
    this.element.querySelector<HTMLButtonElement>(".guide-details")!.hidden = !details;
    this.element.querySelector(".guide-action")!.textContent = final ? "Explore personal space →" : "Next objective →";
    this.element.classList.add("is-complete");
    this.message("");
    this.setBusy(false);
  }

  message(text: string) { this.element.querySelector(".guide-feedback")!.textContent = text; }
  setBusy(busy: boolean) {
    this.element.querySelector<HTMLButtonElement>(".guide-action")!.disabled = busy;
    this.element.querySelectorAll<HTMLInputElement>(".guide-inputs input").forEach((input) => {
      input.disabled = busy;
    });
  }
  show() { this.element.hidden = false; }
  hide() { this.element.hidden = true; }
}
