import type { Vector } from "../math/vector";

export type GuideStep = {
  title: string;
  description: string;
  kind: "suggested" | "addition" | "scale" | "matrix" | "timeline";
  target?: Vector;
  landmarkId?: string;
};

export const guideSteps: GuideStep[] = [
  {
    title: "Add your first vector",
    description: "Start at (1, 1). Apply the suggested vector to reach Edusort.",
    kind: "suggested", target: { x: 3, y: 2 }, landmarkId: "edusort",
  },
  {
    title: "Choose your own addition",
    description: "Enter the vector that moves you from your current position to the gold target (2, 1).",
    kind: "addition", target: { x: 2, y: 1 },
  },
  {
    title: "Reverse your direction",
    description: "Scale your vector to reach the point on the opposite side of the origin.",
    kind: "scale", target: { x: -2, y: -1 },
  },
  {
    title: "Transform the plane",
    description: "Enter a matrix A that sends your current vector to the fixed Leesroutine target (4, 3). The grid will transform with it.",
    kind: "matrix", target: { x: 4, y: 3 }, landmarkId: "leesroutine",
  },
  {
    title: "Reveal the timeline",
    description: "Enter a nonzero matrix with determinant zero. The plane will collapse onto a line and the portfolio will align automatically.",
    kind: "timeline",
  },
];
