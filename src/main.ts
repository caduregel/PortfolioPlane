import { Application } from "pixi.js";
import { bgColor } from "./config";
import { CoordinateScene, type SceneMode } from "./scene/CoordinateScene";
import { MatrixController } from "./controllers/MatrixController";
import { VectorController } from "./controllers/VectorController";
import { GuidedController } from "./controllers/GuidedController";
import { MatrixEditor } from "./components/MatrixEditor";
import { VectorEditor } from "./components/VectorEditor";
import { LandingScreen } from "./ui/Landing";
import { PortfolioPanel } from "./ui/PortfolioPanel";
import { ModeNavigation } from "./ui/ModeNavigation";
import { LandmarkPrompt } from "./ui/LandmarkPrompt";
import { PersonalScene } from "./scene/PersonalScene";
import { PersonalPanel } from "./ui/PersonalPanel";
import { NavigationController } from "./controllers/NavigationController";
import type { Vector } from "./math/vector";
import { IDENTITY, lineDirection } from "./math/matrix";
import "./ui/styles/landing.css";
import "./ui/styles/guide.css";

const app = new Application();
await app.init({
  background: bgColor,
  resizeTo: window,
  antialias: true,
  resolution: window.devicePixelRatio || 1,
  autoDensity: true,
});
document.getElementById("pixi-container")!.appendChild(app.canvas);

const portfolio = new PortfolioPanel();
const proximity = new NavigationController();
const prompt = new LandmarkPrompt((id) => portfolio.open(id));
const scene = new CoordinateScene((id) => portfolio.open(id));
let personalActive = false;
const personalPanel = new PersonalPanel(() => {
  personalActive = false;
  personalScene.hide();
  personalPanel.hide();
  scene.visible = true;
  document.body.className = "";
  fitScene();
  resetWorld();
  landing.open();
});
const personalScene = new PersonalScene((id) => personalPanel.open(id));
app.stage.addChild(scene, personalScene);
app.ticker.add(() => personalScene.tick());

// The scene uses a virtual viewport while the guide occupies the bottom of the screen.
let viewport = { width: app.screen.width, height: app.screen.height };

function updateProximity() {
  // Timeline markers have their own layout and are already clickable.
  const enabled = document.body.classList.contains("free-mode") && !lineDirection(matrices.value);
  prompt.update(enabled ? proximity.getNearbyLandmark(vectors.value) : undefined);
}

function redraw() {
  if (personalActive) {
    personalScene.resize(viewport.width, viewport.height);
    return;
  }
  scene.draw(viewport.width, viewport.height, matrices.value, vectors.value, vectors.additionPreview, matrices.timelineLayout);
  updateProximity();
}

function layout(mode: SceneMode, target?: Vector) {
  if (mode === "personal") {
    personalActive = true;
    scene.visible = false;
    personalScene.resize(viewport.width, viewport.height);
    personalScene.show();
    return;
  }
  scene.setGuideLayout(mode, target);
  redraw();
}

const matrices = new MatrixController(app.ticker, redraw);
const vectors = new VectorController(app.ticker, () => {
  scene.drawCursor(viewport.width, viewport.height, matrices.value, vectors.value, vectors.additionPreview);
  vectorEditor.update(vectors.value);
  updateProximity();
});
function fitScene() {
  const panel = document.querySelector<HTMLElement>(".guide-panel");
  const guiding = document.body.classList.contains("guided-mode") && panel && !panel.hidden;
  const screenWidth = app.screen.width;
  const screenHeight = app.screen.height;
  const availableHeight = guiding
    ? Math.max(1, Math.min(screenHeight, panel.getBoundingClientRect().top - 12))
    : screenHeight;

  // Keep the guided targets visible on smaller screens.
  const scale = guiding
    ? Math.min(1, screenWidth / 560, availableHeight / 400)
    : 1;
  viewport = {
    width: screenWidth / scale,
    height: availableHeight / scale,
  };
  scene.scale.set(scale);
  personalScene.scale.set(scale);
  scene.position.set(0, 0);
  redraw();
}

function resetWorld() {
  personalActive = false;
  personalScene.hide();
  personalPanel.hide();
  scene.visible = true;
  scene.setGuideLayout("world");
  matrices.set(IDENTITY);
  vectors.set({ x: 1, y: 1 });
  redraw();
}

function enterFree() {
  document.body.className = "free-mode";
  navigation.show();
  resetWorld();
}

function enterPersonal() {
  navigation.hide();
  document.body.className = "personal-mode";
  layout("personal");
  personalPanel.show();
  fitScene();
}

const navigation = new ModeNavigation(
  () => {
    document.body.className = "";
    updateProximity();
    navigation.hide();
    landing.open();
  },
  enterFree,
  (id) => portfolio.open(id),
  enterPersonal,
);

const guide = new GuidedController(
  vectors, matrices, layout,
  (id) => portfolio.open(id),
  (finished) => {
    navigation.hide();
    if (finished && personalActive) {
      document.body.className = "personal-mode";
      personalPanel.show();
      fitScene();
    } else {
      document.body.className = "";
      resetWorld();
      fitScene();
      landing.open();
    }
  },
);

new MatrixEditor((matrix) => {
  const isZero = Object.values(matrix).every((entry) => entry === 0);
  matrices.apply(matrix, () => {
    if (isZero && document.body.classList.contains("free-mode")) {
      enterPersonal();
    }
  });
});
const vectorEditor = new VectorEditor(
  (scalar) => vectors.scale(scalar),
  (vector) => vectors.add(vector),
  () => vectors.reset(),
);
vectorEditor.update(vectors.value);

const landing = new LandingScreen((mode) => {
  if (mode === "guided") {
    document.body.className = "guided-mode";
    navigation.hide();
    resetWorld();
    guide.start();
    fitScene();
  } else if (mode === "free") {
    enterFree();
  } else {
    document.body.className = "direct-mode";
    resetWorld();
    navigation.show();
    navigation.browse();
  }
});

// The guide changes height between objectives and when feedback appears.
const guidePanel = document.querySelector<HTMLElement>(".guide-panel")!;
const guideResizeObserver = new ResizeObserver(fitScene);
guideResizeObserver.observe(guidePanel);

fitScene();
app.renderer.on("resize", fitScene);
landing.open();
