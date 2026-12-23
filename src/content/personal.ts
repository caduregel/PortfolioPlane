export type PersonalLandmark = {
  id: string;
  title: string;
  label: string;
  description: string;
};

export const personalLandmarks: PersonalLandmark[] = [
  {
    id: "leiden-home", title: "Leiden", label: "Home",
    description: "TODO",
  },
  {
    id: "triathlon", title: "Triathlon", label: "Swim, Bike, Run",
    description: "TODO",
  },
  {
    id: "skating", title: "Ice skating", label: "On the ice",
    description: "",
  },
  {
    id: "njord", title: "Njord", label: "Rowing",
    description: "TODO",
  },
  {
    id: "cooking", title: "Cooking", label: "experimenting with recipes",
    description: "TODO",
  },
];
