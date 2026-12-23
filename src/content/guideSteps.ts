export type GuideStep = {
  id: string;
  title: string;
  description: string;
  operation: "add";
  landmarkId: string;
};

export const guideSteps: GuideStep[] = [
  {
    id: "algorithms",
    title: "Explore Edusort",
    description: "Add the suggested vector to reach an independent algorithm project.",
    operation: "add", landmarkId: "edusort",
  },
  {
    id: "education",
    title: "Explore Leesroutine",
    description: "Move to a second education project by adding another vector.",
    operation: "add", landmarkId: "leesroutine",
  },
  {
    id: "tutoring",
    title: "Explore Teachbuddy",
    description: "Add a vector to travel across the plane to my tutoring-platform experience.",
    operation: "add", landmarkId: "teachbuddy",
  },
  {
    id: "engineering",
    title: "Explore Codecapi",
    description: "Travel to my production engineering experience.",
    operation: "add", landmarkId: "codecapi",
  },
  {
    id: "mathematics",
    title: "Explore Leiden University",
    description: "Reach the mathematical studies behind this portfolio.",
    operation: "add", landmarkId: "leiden",
  },
];
