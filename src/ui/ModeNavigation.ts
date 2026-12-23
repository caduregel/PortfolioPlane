import { landmarks } from "../content/landmarks";

export class ModeNavigation {
  private toolbar = document.createElement("nav");
  private dialog = document.createElement("dialog");

  constructor(
    onModes: () => void,
    onFree: () => void,
    onDetails: (id: string) => void,
    onPersonal: () => void,
  ) {
    this.toolbar.className = "mode-toolbar";
    this.toolbar.setAttribute("aria-label", "Exploration navigation");
    const button = (text: string, action: () => void) => {
      const item = document.createElement("button");
      item.textContent = text;
      item.addEventListener("click", action);
      return item;
    };
    this.toolbar.append(
      button("Exploration modes", onModes),
      button("Free exploration", onFree),
      button("Browse portfolio", () => this.browse()),
    );

    this.dialog.className = "direct-browser";
    this.dialog.setAttribute("aria-labelledby", "direct-browser-title");
    const header = document.createElement("header");
    const intro = document.createElement("div");
    intro.innerHTML = '<span class="direct-eyebrow">PORTFOLIO INDEX</span><h2 id="direct-browser-title">Explore my world</h2><p>Choose a project, experience, or a look beyond the work.</p>';
    const close = button("×", () => this.dialog.close());
    close.className = "direct-close";
    close.setAttribute("aria-label", "Close portfolio browser");
    header.append(intro, close);
    const sections = document.createElement("div");
    sections.className = "direct-sections";

    const addSection = (title: string, items: { title: string; description: string; action: () => void }[]) => {
      const section = document.createElement("section");
      const heading = document.createElement("h3");
      heading.textContent = title;
      const cards = document.createElement("div");
      cards.className = "direct-cards";
      for (const item of items) {
        const card = button("", () => {
          this.dialog.close();
          item.action();
        });
        card.className = "direct-card";
        const text = document.createElement("span");
        const name = document.createElement("strong");
        name.textContent = item.title;
        const description = document.createElement("small");
        description.textContent = item.description;
        text.append(name, description);
        const arrow = document.createElement("span");
        arrow.className = "direct-arrow";
        arrow.textContent = "→";
        arrow.setAttribute("aria-hidden", "true");
        card.append(text, arrow);
        cards.append(card);
      }
      section.append(heading, cards);
      sections.append(section);
    };

    for (const [kind, title] of [["project", "Projects"], ["experience", "Experience & education"], ["about", "About"]] as const) {
      const items = landmarks.filter((item) => item.type === kind).map((item) => ({
        title: item.title,
        description: item.description,
        action: () => onDetails(item.id),
      }));
      if (items.length) addSection(title, items);
    }
    addSection("Beyond work", [{
      title: "Personal space",
      description: "Explore Leiden, triathlon, ice skating, Njord and music.",
      action: onPersonal,
    }]);
    this.dialog.append(header, sections);
    document.body.append(this.toolbar, this.dialog);
    this.hide();
  }

  show() { this.toolbar.hidden = false; }
  hide() { this.toolbar.hidden = true; if (this.dialog.open) this.dialog.close(); }
  browse() { if (!this.dialog.open) this.dialog.showModal(); }
}
