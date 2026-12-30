export const topics = {
  hiring: "Hiring",
  website: "Website development",
  ai: "AI integration",
  collaboration: "Collaboration",
} as const;
export type Topic = keyof typeof topics;
