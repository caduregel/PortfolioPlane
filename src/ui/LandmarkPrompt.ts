import type { Landmark } from "../content/landmarks";

export class LandmarkPrompt {
  private element = document.createElement("aside");
  private currentId: string | null = null;

  constructor(private onOpen: (id: string) => void) {
    this.element.className = "landmark-prompt";
    this.element.setAttribute("aria-label", "Nearby landmark");
    this.element.innerHTML = `
      <div class="landmark-prompt-heading" role="status" aria-live="polite">
        <span class="landmark-prompt-eyebrow">LANDMARK REACHED</span>
        <strong class="landmark-prompt-title"></strong>
      </div>
      <button class="landmark-prompt-view" type="button"></button>
      <button class="landmark-prompt-close" type="button" aria-label="Dismiss landmark prompt">×</button>
    `;
    this.element.querySelector(".landmark-prompt-view")!.addEventListener("click", () => {
      if (this.currentId) this.onOpen(this.currentId);
      this.element.hidden = true;
    });
    this.element.querySelector(".landmark-prompt-close")!.addEventListener("click", () => {
      this.element.hidden = true;
    });
    this.element.hidden = true;
    document.body.appendChild(this.element);
  }

  update(landmark?: Landmark) {
    const id = landmark?.id ?? null;
    // Keep a dismissed prompt hidden until the visitor leaves this landmark.
    if (id === this.currentId) return;
    this.currentId = id;
    if (!landmark) {
      this.element.hidden = true;
      return;
    }
    this.element.querySelector(".landmark-prompt-title")!.textContent = landmark.title;
    this.element.querySelector(".landmark-prompt-view")!.textContent = `View ${landmark.title} →`;
    this.element.hidden = false;
  }
}
