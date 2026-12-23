import { personalLandmarks } from "../content/personal";

export class PersonalPanel {
  private dialog = document.createElement("dialog");
  private toolbar = document.createElement("nav");

  constructor(onExit: () => void) {
    this.dialog.className = "portfolio-panel personal-panel";
    this.dialog.setAttribute("aria-label", "Personal space");
    this.toolbar.className = "mode-toolbar personal-toolbar";
    this.toolbar.setAttribute("aria-label", "Personal exploration");
    const browse = document.createElement("button");
    browse.textContent = "Browse personal space";
    browse.addEventListener("click", () => this.browse());
    const exit = document.createElement("button");
    exit.textContent = "Portfolio modes";
    exit.addEventListener("click", onExit);
    this.toolbar.append(browse, exit);
    document.body.append(this.dialog, this.toolbar);
    this.hide();
  }

  show() { this.toolbar.hidden = false; }
  hide() {
    this.toolbar.hidden = true;
    if (this.dialog.open) this.dialog.close();
  }

  private closeButton() {
    const button = document.createElement("button");
    button.className = "portfolio-close";
    button.textContent = "Close ×";
    button.addEventListener("click", () => this.dialog.close());
    return button;
  }

  browse() {
    this.dialog.replaceChildren(this.closeButton());
    const title = document.createElement("h2");
    title.textContent = "Beyond the portfolio";
    this.dialog.append(title);
    for (const item of personalLandmarks) {
      const button = document.createElement("button");
      button.className = "direct-item";
      button.textContent = item.title;
      button.addEventListener("click", () => this.open(item.id));
      this.dialog.append(button);
    }
    if (!this.dialog.open) this.dialog.showModal();
  }

  open(id: string) {
    const item = personalLandmarks.find((entry) => entry.id === id);
    if (!item) return;
    const back = document.createElement("button");
    back.className = "personal-back";
    back.textContent = "← Personal space";
    back.addEventListener("click", () => this.browse());
    const label = document.createElement("p");
    label.className = "portfolio-category";
    label.textContent = item.label;
    const title = document.createElement("h2");
    title.textContent = item.title;
    const description = document.createElement("p");
    description.textContent = item.description;
    this.dialog.replaceChildren(this.closeButton(), back, label, title, description);
    if (!this.dialog.open) this.dialog.showModal();
  }
}
