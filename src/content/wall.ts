import { memories } from "./memories.ts";

export const roles = {
  all: "All", participant: "Participant", visit: "Campus visit",
  organized: "Organized", certificates: "Certificates",
} as const;
export type Role = keyof typeof roles;

export type Entry = {
  id: string; category: Exclude<Role, "all">; title: string; role: string;
  date: string; description: string; alt: string; art: string;
  tone: string; clip?: string; story?: string;
};
const story = "/journey/ai-hack-x-mrdu";

const event = { category:"organized", date:"3–4 Oct 2026", story, role:"AI HACK × MRDU", tone:"lilac" } as const;

export const eventFilms = ([
  ["aisle","Down the aisle","The camera looks down the centre aisle and pans across the auditorium seats.","The Crowd Pulled Up for THE Event."],
  ["pan","From the stage","The view moves from the guests on stage to the audience in front of them."],
  ["mic","At the microphone","Two people watch from the front as a speaker addresses the hall.","Grow up watching Ganesh Anna, And My Event made it Possible to Meet him in Person."],
  ["audience","The front rows","Attendees clap in the front rows under green lights.","The Claps Says it all"],
  ["dance","In step","Three dancers link hands, lean apart and break into a group routine."],
  ["lights","House lights","A speaker faces the crowd as the stage lights change from red to blue.","Live Music band made the day"],
] as const).map(([key,title,alt,description=alt]) => ({
  ...event, id:"mrdu-"+key, art:"mrdu-"+key, clip:"mrdu-"+key, title, description, alt,
}));

export const photos: Entry[] = [
  {...memories[0], id:"team-azure", category:"participant", date:"3–5 Sep 2025"},
  {...memories[1], id:"iit-dhanbad", category:"visit", date:"2026"},
  {...memories[2], id:"ai-hack-x-mrdu", category:"organized", date:"3–4 Oct 2026", story},
  { ...event, id:"mrdu-speaker", art:"mrdu-speaker", title:"On the mic", tone:"gold",
    alt:"A speaker in glasses holding a microphone under a spotlight", description:"A moment from the talks in the auditorium." },
  { ...event, id:"mrdu-team", art:"mrdu-team", title:"Together on stage", tone:"mint",
    alt:"People wearing jury and team badges standing side by side", description:"Team members and jurors gathered for a group picture." },
];

// Only add approved, redacted local certificate images here.
export const certificates: Entry[] = [
  { id:"venturex", category:"certificates", date:"2026", title:"VentureX", role:"Finalist",
    description:"I represented Code Titans in the VentureX finals at E-Summit 2026, IIT (ISM) Dhanbad.",
    art:"venturex", alt:"Certificate of Merit for A. Lohith, Code Titans, VentureX finalist at E-Summit 2026", tone:"gold" },
  { id:"corizo-ai", category:"certificates", date:"5 May – 5 Jun 2026", title:"Artificial Intelligence", role:"Corizo intern",
    description:"I completed an Artificial Intelligence internship at Corizo. My projects were CorMetrics and SpotifyIQ.",
    art:"corizo-ai", alt:"Corizo certificate of internship in Artificial Intelligence for Annaram Lohith, May to June 2026", tone:"lilac" },
  { id:"corizo-ml", category:"certificates", date:"5 Feb – 5 Mar 2026", title:"Machine Learning", role:"Corizo intern",
    description:"I completed my Machine Learning internship at Corizo in March 2026.",
    art:"corizo-ml", alt:"Corizo certificate of internship in Machine Learning for Annaram Lohith, February to March 2026", tone:"mint" },
];

export const clips: Entry[] = [
  ...eventFilms,
  { ...memories[2], id:"auditorium", category:"organized", date:"3–4 Oct 2026",
    title:"Major Auditorium", art:"major-auditorium", alt:"Rows of attendees in the auditorium",
    description:"A view across the audience at AI HACK × MRDU.", clip:"auditorium-silent", story },
  { ...memories[2], id:"applause", category:"organized", date:"3–4 Oct 2026",
    title:"From the audience", art:"applause-still", alt:"An attendee applauding in the audience",
    description:"An attendee applauds from the front rows.", clip:"applause", story },
];

export function wallURL(role: Role, id?: string) {
  const params = new URLSearchParams();
  if (role !== "all") params.set("role", role);
  if (id) params.set("memory", id);
  return "/journey" + (params.size ? "?" + params : "") + "#journey";
}
