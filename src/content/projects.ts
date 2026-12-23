export type Project = {
    id: string;
    title: string;
    description: string;
    technologies: string[];
    github?: string;
    liveUrl?: string;
};

export const projects: Project[] = [
    {
        id: "first-app",
        title: "My first application",

        description:
            "A full-stack application built to explore modern web development.",

        technologies: [
            "TypeScript",
            "React",
            "Node.js",
        ],
    },
];