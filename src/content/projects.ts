export type Project = {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  liveUrl?: string;
};

export const projects: Project[] = [
  {
    id: "edusort",
    title: "Edusort",
    description: "An independently built sorting algorithm designed to help teachers organize students and classes. The implementation is publicly available.",
    technologies: ["Algorithms", "Education"],
    liveUrl: "https://edusort.net",
  },
  {
    id: "leesroutine",
    title: "Leesroutine",
    description: "An independent web application in development for the 3V reading method, giving teachers ready-to-use reading lessons and educational materials.",
    technologies: ["Web development", "Education"],
    liveUrl: "https://leesroutine.nl",
  },
];
