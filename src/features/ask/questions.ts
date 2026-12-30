import { projects } from "../../content/published.ts";
import { certificates, photos, wallURL } from "../../content/wall.ts";

export type Question = {
  question: string;
  answer: string;
  href: string;
  label: string;
  keywords: string;
};

const prompts = {
  cormetrics: ["What does CorMetrics do?", "heart health AI ML models"],
  spotifyiq: ["What does SpotifyIQ recommend?", "music song recommendations AI ML"],
  scamshield: ["What does ScamShield check?", "scam fraud texts"],
  voca: ["Who is VOCA for?", "school student career advice"],
} as const;

function memory(id: string) {
  const item = [...photos,...certificates].find(entry=>entry.id===id);
  if (!item) throw new Error("Unknown public record " + id);
  return wallURL(item.category,item.id);
}

export const questions: Question[] = [
  {
    question:"What did Lohith build at his first hackathon?",
    answer:"At Sustainovation, Lohith worked with Team Azure on a rainwater recycling system.",
    href:memory("team-azure"), label:"See Sustainovation", keywords:"participant sustainability water",
  },
  {
    question:"What was Lohith’s role at AI HACK × MRDU?",
    answer:"As Sponsorship Lead, Lohith prioritized how well sponsors fit the hackathon over the number of sponsors.",
    href:"/journey/ai-hack-x-mrdu", label:"Read the event story", keywords:"leadership organized sponsor decision",
  },
  {
    question:"What did Lohith build during his AI internship?",
    answer:"At Corizo, Lohith built CorMetrics and SpotifyIQ during his May–June 2026 AI internship.",
    href:memory("corizo-ai"), label:"View the AI certificate", keywords:"internships projects artificial intelligence",
  },
  {
    question:"When was the machine learning internship?",
    answer:"Lohith completed a machine learning internship at Corizo from 5 February to 5 March 2026.",
    href:memory("corizo-ml"), label:"View the ML certificate", keywords:"internships ML dates",
  },
  {
    question:"What happened at IIT Dhanbad?",
    answer:"Lohith represented Code Titans in the VentureX finals at E-Summit 2026.",
    href:memory("venturex"), label:"View the certificate of merit", keywords:"finalist competition ISM",
  },
  ...projects.map(project=>({
    question:prompts[project.slug][0],
    answer:project.summary,
    href:"/work/"+project.slug,
    label:"Explore "+project.title,
    keywords:"projects built "+project.title+" "+prompts[project.slug][1],
  })),
];
