import type { Vector } from "../math/vector";

export type Landmark = {
    id: string;
    title: string;
    description: string;

    position: Vector;

    type: "project" | "experience" | "about";

    radius: number;

    projectId?: string;
};

export const landmarks: Landmark[] = [
    {
        id: "first-project",
        title: "First application",
        description: "My first larger software project.",

        position: { x: 3, y: 2 },

        type: "project",
        radius: 0.4,

        projectId: "first-app",
    },

    {
        id: "university",
        title: "University",
        description: "My mathematical and technical studies.",

        position: { x: 5, y: 3 },

        type: "experience",
        radius: 0.4,
    },
];