export type Media = {
  kind: "image" | "video";
  src: `/media/${string}`;
  alt: string;
  width: number;
  height: number;
  credit?: string;
  caption?: string;
};

export type Project = {
  slug: string;
  category: "Web" | "AI";
  title: string;
  summary: string;
  question: string;
  decision: string;
  test: string;
  limitation: string;
  source: string;
  tests: string;
  demo?: string;
  role?: string;
  collaborators?: readonly string[];
  media?: readonly Media[];
};

export type Achievement = {
  title: string;
  date: string;
  role: "participant" | "volunteer" | "organizer" | "sponsorship-lead" | "finalist" | "winner";
  team?: string;
  contribution: string;
  evidenceUrl?: string;
  media?: readonly Media[];
};

export type Experience = {
  kind: "education" | "internship" | "leadership";
  organization: string;
  role: string;
  start?: string;
  end?: string;
  status: "current" | "completed";
  description: string;
};

export type SocialLink = {
  label: "GitHub" | "LinkedIn" | "Instagram";
  href: `https://${string}`;
};

export type Service = {
  title: string;
  description: string;
  exampleSlug: string;
  contact: SocialLink;
};
