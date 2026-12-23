import { landmarks } from "./landmarks";
import type { Vector } from "../math/vector";

export type GuideStep = {
  title: string;
  description: string;
  kind: "suggested" | "addition" | "scale" | "matrix" | "timeline" | "origin";
  target?: Vector;
  landmarkId?: string;
};

function positionOf(id: string): Vector {
  const landmark = landmarks.find((item) => item.id === id);
  if (!landmark) throw new Error(`Unknown landmark: ${id}`);
  return { ...landmark.position };
}

const codecapi = positionOf("codecapi");

export const guideSteps: GuideStep[] = [
  {
    title: "Add your first vector",
    description: "Apply the suggested vector to visit Teachbuddy, the first dated experience.",
    kind: "suggested", target: positionOf("teachbuddy"), landmarkId: "teachbuddy",
  },
  {
    title: "Choose your own addition",
    description: "Enter the vector that takes you to Codecapi, the next experience to the right.",
    kind: "addition", target: codecapi, landmarkId: "codecapi",
  },
  {
    title: "Reverse your direction",
    description: "Scale your vector to reach the point opposite Codecapi across the origin.",
    kind: "scale", target: { x: -codecapi.x, y: -codecapi.y },
  },
  {
    title: "Transform the plane",
    description: "Enter an invertible matrix that sends your vector to the fixed Edusort target. The grid transforms with it.",
    kind: "matrix", target: positionOf("edusort"), landmarkId: "edusort",
  },
  {
    title: "Reveal the timeline",
    description: "Enter a nonzero matrix with determinant zero. The plane collapses onto a line and the landmarks align automatically.",
    kind: "timeline",
  },  {
    title: "Back to the origin",
    description: "Enter the zero matrix to bring every point to the origin. A new space beyond my personal life.",
    kind: "origin",
  },
];
