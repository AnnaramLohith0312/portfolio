
type Page = { title: string; description: string; headline: string; line: string };
export type Path = "/" | "/work" | "/journey" | "/journey/ai-hack-x-mrdu" | "/contribute" | `/work/${typeof import("../lib/projects").allowedSlugs[number]}`;

export const pages: Record<Path, Page> = {
  "/": {
    title: "Lohith Annaram — AI & full-stack developer in Hyderabad",
    description: "I build AI tools and web apps in Hyderabad. Explore my code, see how I test projects and follow my journey from hackathon participant to Sponsorship Lead.",
    headline: "Lohith Annaram", line: "AI & full-stack developer in Hyderabad",
  },
  "/work": {
    title: "AI and web projects · Lohith Annaram",
    description: "Browse my project case studies by name or category. Each one links to the code and tests behind a design decision.",
    headline: "Selected work", line: "AI and web projects, with code and tests",
  },
  "/work/cormetrics": {
    title: "CorMetrics · Lohith Annaram",
    description: "I built CorMetrics during my AI internship at Corizo. See how five classifiers feed a cardiovascular screening dashboard and where the score falls short.",
    headline: "CorMetrics", line: "Five models, one screening score",
  },
  "/work/spotifyiq": {
    title: "SpotifyIQ · Lohith Annaram",
    description: "I connected React to a Python recommendation service during my Corizo internship. See how SpotifyIQ finds tracks with similar audio features.",
    headline: "SpotifyIQ", line: "Finding songs that sound alike",
  },
  "/work/scamshield": {
    title: "ScamShield · Lohith Annaram",
    description: "How does ScamShield distinguish a request for a one-time password from a warning about sharing it? Explore the message checks, tests and limits.",
    headline: "ScamShield", line: "Spotting suspicious messages",
  },
  "/work/voca": {
    title: "VOCA · Lohith Annaram",
    description: "VOCA suggests career paths based on a person’s education or career stage. In this case study, I explain how it handles unclear answers.",
    headline: "VOCA", line: "Career guidance tailored to your stage",
  },
  "/journey": {
    title: "Hackathons, studies and internships · Lohith Annaram",
    description: "Follow my journey from a water recycling project with Team Azure to organizing AI HACK × MRDU, with photos, event clips and notes from my studies.",
    headline: "My journey", line: "From participant to hackathon organizer",
  },
  "/journey/ai-hack-x-mrdu": {
    title: "AI HACK × MRDU 2026 · Lohith Annaram",
    description: "As Sponsorship Lead for AI HACK × MRDU, I chose sponsors for their fit with the event. See the team and the auditorium in photos and short clips.",
    headline: "AI HACK × MRDU", line: "My experience as Sponsorship Lead",
  },
  "/contribute": {
    title: "Contribute to a project · Lohith Annaram",
    description: "Suggest a test case, report an issue or propose a collaboration. Start with repository guides and examples from my AI and web projects.",
    headline: "Contribute", line: "What would you change?",
  },
};

export const paths = Object.keys(pages) as Path[];
export function card(path: Path) {
  const { headline, line } = pages[path];
  const byline = path.startsWith("/work/") ? "Case study by Lohith Annaram" : "Lohith Annaram";
  return { path: "/share/" + (path.slice(1).replaceAll("/", "-") || "home") + ".png",
    headline, line, byline, alt: [headline, line, byline].join(" — ") };
}
