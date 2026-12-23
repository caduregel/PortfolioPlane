import { Application } from "pixi.js";

import { bgColor } from "./config";

import { CoordinateScene } from "./scene/CoordinateScene";

import { MatrixController } from "./controllers/MatrixController";
import { VectorController } from "./controllers/VectorController";
import { GuidedController } from "./controllers/GuidedController";

import { MatrixEditor } from "./components/MatrixEditor";
import { VectorEditor } from "./components/VectorEditor";

import { LandingScreen } from "./ui/Landing";
import { PortfolioPanel } from "./ui/PortfolioPanel";

import "./ui/styles/landing.css";
import "./ui/styles/guide.css";

// Initialize PixiJS

const app = new Application();

await app.init({
  background: bgColor,
  resizeTo: window,
  antialias: true,
  resolution: window.devicePixelRatio || 1,
  autoDensity: true,
});

document
  .getElementById("pixi-container")!
  .appendChild(app.canvas);

// Scene

const scene = new CoordinateScene();

app.stage.addChild(scene);

// Rendering

function redraw() {
  const { width, height } = app.screen;

  scene.draw(
    width,
    height,
    matrixController.value,
    vectorController.value
  );
}

function redrawCursor() {
  const { width, height } = app.screen;

  scene.drawCursor(
    width,
    height,
    matrixController.value,
    vectorController.value
  );
}

// Controllers

const matrixController = new MatrixController(
  app.ticker,
  redraw
);

const vectorController = new VectorController(
  app.ticker,
  () => {
    redrawCursor();

    vectorEditor.update(
      vectorController.value
    );

    guidedController.checkArrival();
  }
);

const portfolioPanel = new PortfolioPanel();

const guidedController = new GuidedController(
  vectorController,
  (id) => portfolioPanel.open(id),
  () => {
    document.body.classList.remove("guided-mode");
    landingScreen.open();
  },
);

// Editors

new MatrixEditor((matrix) => {
  matrixController.apply(matrix);
});

const vectorEditor = new VectorEditor(
  (scalar) => vectorController.scale(scalar),

  (vector) => vectorController.add(vector),

  () => vectorController.reset()
);

vectorEditor.update(vectorController.value);

// Landing screen

const landingScreen = new LandingScreen((mode) => {
  if (mode === "guided") {
    document.body.classList.add("guided-mode");
    guidedController.start();
  }
});

// Initial render

redraw();

app.renderer.on("resize", redraw);

// Welcome the visitor

landingScreen.open();