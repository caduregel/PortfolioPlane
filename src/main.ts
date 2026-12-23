import { Application } from "pixi.js";

import { bgColor } from "./config";

import { CoordinateScene } from "./scene/CoordinateScene";

import { MatrixController } from "./controllers/MatrixController";
import { VectorController } from "./controllers/VectorController";

import { MatrixEditor } from "./components/MatrixEditor";
import { VectorEditor } from "./components/VectorEditor";

// Initialize Pixi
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
    vectorEditor.update(vectorController.value);
  }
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

// Initial state
vectorEditor.update(vectorController.value);

redraw();

// Resize
app.renderer.on("resize", redraw);