import { landmarks } from "../content/landmarks";
import { projects } from "../content/projects";

export class PortfolioPanel {
  private dialog = document.createElement("dialog");

  constructor() {
    this.dialog.className = "portfolio-panel";
    document.body.appendChild(this.dialog);
  }

  open(landmarkId: string) {
    const landmark = landmarks.find((item) => item.id === landmarkId);
    if (!landmark) return;
    const project = projects.find((item) => item.id === landmark.projectId);
    this.dialog.replaceChildren();

    const close = document.createElement("button");
    close.className = "portfolio-close";
    close.textContent = "Close ×";
    close.addEventListener("click", () => this.dialog.close());

    const category = document.createElement("p");
    category.className = "portfolio-category";
    category.textContent = landmark.type === "project" ? "PROJECT" : "EXPERIENCE & EDUCATION";
    const title = document.createElement("h2");
    title.textContent = project?.title ?? landmark.title;
    title.id = "portfolio-panel-title";
    this.dialog.setAttribute("aria-labelledby", title.id);
    const description = document.createElement("p");
    description.textContent = project?.description ?? landmark.description;
    this.dialog.append(close, category, title, description);

    if (landmark.details) {
      const details = document.createElement("p");
      details.textContent = landmark.details;
      this.dialog.append(details);
    }
    const tags = project?.technologies ?? landmark.tags ?? [];
    const list = document.createElement("div");
    list.className = "portfolio-tags";
    for (const tag of tags) {
      const chip = document.createElement("span");
      chip.textContent = tag;
      list.append(chip);
    }
    this.dialog.append(list);
    if (project?.liveUrl) {
      const link = document.createElement("a");
      link.href = project.liveUrl;
      link.textContent = "Visit project ↗";
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      this.dialog.append(link);
    }
    if (!this.dialog.open) this.dialog.showModal();
  }
}
