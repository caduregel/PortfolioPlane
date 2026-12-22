import { Application } from "pixi.js";
import { Grid } from "./components/Grid";
import { Axes } from "./components/Axes";
import { Vector } from "./components/Vector";
import { MatrixEditor } from "./components/MatrixEditor";
import { VectorEditor } from "./components/VectorEditor";
import { bgColor } from "./config";

import {
  IDENTITY,
  lerpMatrix,
  transformVector,
  scaleVector,
  addVectors,
  type Matrix,
  type Vector as WorldVector,
  lerpVector,
} from "./math/matrix";

import { easeInOutCubic } from "./math/easing";

const app = new Application();

await app.init({
  background: bgColor,
  resizeTo: window,
  antialias: true,
  resolution: window.devicePixelRatio || 1,
  autoDensity: true,
});

document.getElementById("pixi-container")!.appendChild(app.canvas);

// Scene components
const grid = new Grid();
const axes = new Axes();
const cursorVector = new Vector();

app.stage.addChild(grid, axes, cursorVector);

// State
let currentMatrix: Matrix = { ...IDENTITY };
let worldVector: WorldVector = { x: 1, y: 1 };

let cancelAnimation: (() => void) | null = null;

// Draw transformed cursor
function drawCursor() {
  const { width, height } = app.screen;
  const displayed = transformVector(currentMatrix, worldVector);

  cursorVector.draw(displayed.x, displayed.y, width, height);
}

// Draw the scene
function redraw() {
  const { width, height } = app.screen;

  grid.draw(width, height, currentMatrix);
  axes.draw(width, height, currentMatrix);
  drawCursor();
}

// Central vector setter
function setWorldVector(vector: WorldVector) {
  if (!Number.isFinite(vector.x) || !Number.isFinite(vector.y)) return;

  worldVector = { ...vector };

  drawCursor();
  vectorEditor.update(worldVector);
}


let cancelVectorAnimation: (() => void) | null = null;

function animateVector(target: WorldVector) {
  cancelVectorAnimation?.();

  const start = { ...worldVector };
  const end = { ...target };
  const duration = 600;
  const startTime = performance.now();

  const animate = () => {
    const elapsed = performance.now() - startTime;
    const t = Math.min(elapsed / duration, 1);
    const eased = easeInOutCubic(t);

    setWorldVector(lerpVector(start, end, eased));

    if (t >= 1) {
      app.ticker.remove(animate);
      cancelVectorAnimation = null;
    }
  };

  app.ticker.add(animate);

  cancelVectorAnimation = () => {
    app.ticker.remove(animate);
  };
}


// Vector operations
function scaleCursor(scalar: number) {
  animateVector(scaleVector(worldVector, scalar));
}

function addToCursor(vector: WorldVector) {
  animateVector(addVectors(worldVector, vector));
}

function resetCursor() {
  animateVector({ x: 1, y: 1 });
}

// Matrix animation
function applyMatrix(target: Matrix) {
  cancelAnimation?.();

  const start = { ...currentMatrix };
  const duration = 800;
  const startTime = performance.now();

  const animate = () => {
    const elapsed = performance.now() - startTime;
    const t = Math.min(elapsed / duration, 1);
    const eased = easeInOutCubic(t);

    currentMatrix = lerpMatrix(start, target, eased);

    redraw();

    if (t >= 1) {
      app.ticker.remove(animate);
      cancelAnimation = null;
    }
  };

  app.ticker.add(animate);

  cancelAnimation = () => {
    app.ticker.remove(animate);
  };
}

// Editors
new MatrixEditor(applyMatrix);

const vectorEditor = new VectorEditor(
  scaleCursor,
  addToCursor,
  resetCursor
);

vectorEditor.update(worldVector);

// Initial render
redraw();

app.renderer.on("resize", redraw);