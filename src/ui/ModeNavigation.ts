import { landmarks } from "../content/landmarks";

export class ModeNavigation {
  private toolbar = document.createElement("nav");
  private dialog = document.createElement("dialog");

  constructor(onModes: () => void, onFree: () => void, onDetails: (id: string) => void) {
    this.toolbar.className = "mode-toolbar";
    this.toolbar.setAttribute("aria-label", "Exploration navigation");
    const modes = document.createElement("button");
    modes.textContent = "Exploration modes";
    modes.addEventListener("click", onModes);
    const free = document.createElement("button");
    free.textContent = "Free exploration";
    free.addEventListener("click", onFree);
    this.toolbar.append(modes, free);
    this.dialog.className = "portfolio-panel direct-panel";
    this.dialog.setAttribute("aria-label", "Browse portfolio");
    const heading = document.createElement("h2");
    heading.textContent = "Browse portfolio";
    const close = document.createElement("button");
    close.textContent = "Close ×";
    close.className = "portfolio-close";
    close.addEventListener("click", () => this.dialog.close());
    this.dialog.append(close, heading);
    for (const landmark of landmarks) {
      const button = document.createElement("button");
      button.className = "direct-item";
      button.textContent = landmark.title;
      button.addEventListener("click", () => {
        this.dialog.close();
        onDetails(landmark.id);
      });
      this.dialog.append(button);
    }
    document.body.append(this.toolbar, this.dialog);
    this.hide();
  }

  show() { this.toolbar.hidden = false; }
  hide() { this.toolbar.hidden = true; }
  browse() { if (!this.dialog.open) this.dialog.showModal(); }
}
