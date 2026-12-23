import type { Vector } from "../math/vector";

export type Landmark = {
  id: string;
  title: string;
  description: string;
  details?: string;
  tags?: string[];
  position: Vector;
  type: "project" | "experience" | "about";
  radius: number;
  projectId?: string;
  timelineLabel?: string;
};

// Dated experience runs left to right. Undated projects follow as a separate group.
export const landmarks: Landmark[] = [
  {
    timelineLabel: "Jul 2025 – Feb 2026",
    id: "teachbuddy", title: "Teachbuddy", type: "experience",
    position: { x: -4, y: 1 }, radius: 0.4,
    description: "Full-stack development for a peer-tutoring platform used by schools.",
    details: "July 2025 – February 2026. Worked on production features, backend development and database integration using TypeScript, React, PostgreSQL and GraphQL.",
    tags: ["TypeScript", "React", "PostgreSQL", "GraphQL"],
  },
  {
    timelineLabel: "Mar – Aug 2026",
    id: "codecapi", title: "Codecapi", type: "experience",
    position: { x: -2, y: 2 }, radius: 0.4,
    description: "Full-stack engineering across production web applications.",
    details: "March 2026 – August 2026. Worked with TypeScript, React, PostgreSQL, SQLite and Drizzle ORM, including migrations, CI/CD and DevOps workflows.",
    tags: ["TypeScript", "React", "Drizzle ORM", "CI/CD"],
  },
  {
    timelineLabel: "Sep 2026 – present",
    id: "leiden", title: "Leiden University", type: "experience",
    position: { x: 0, y: -1 }, radius: 0.4,
    description: "BSc Mathematics at Leiden University.",
    details: "Started in September 2026. Mathematical studies underpin the coordinate plane and linear algebra interactions in this portfolio.",
    tags: ["Mathematics", "Education"],
  },
  {
    timelineLabel: "Project · date pending",
    id: "edusort", title: "Edusort", type: "project", projectId: "edusort",
    position: { x: 2, y: 1 }, radius: 0.4,
    description: "An algorithm for organizing students and classes.",
  },
  {
    timelineLabel: "Project · date pending",
    id: "leesroutine", title: "Leesroutine", type: "project", projectId: "leesroutine",
    position: { x: 4, y: 3 }, radius: 0.4,
    description: "A reading-lesson web application for teachers.",
  },
];
