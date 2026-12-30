import type { Project, SocialLink } from "./types.ts";

const repo = "https://github.com/AnnaramLohith0312/voca-ai-platform/blob/main/voca-path-finder/src";

export const projects = [
  {
    slug: "cormetrics",
    category: "AI",
    title: "CorMetrics",
    summary: "A cardiovascular screening app that combines predictions from five machine learning models.",
    question: "How do five models produce one screening score?",
    role: "I built CorMetrics during my AI internship at Corizo. I trained the models, connected them to a FastAPI service and built the dashboard.",
    decision: "The app calculates features such as BMI and pulse pressure. The server averages the probabilities from five classifiers and returns the combined score alongside each model’s prediction.",
    test: "The API test signs in, submits sample values, checks BMI and pulse pressure, then retrieves the saved prediction by its record ID.",
    limitation: "This is an educational screening project. A model score cannot diagnose a medical condition. Use fictional details for the demo.",
    demo: "https://cardiopredictionalgorithm.vercel.app/",
    source: "https://github.com/AnnaramLohith0312/Cardio_Prediction_Algorithm/blob/main/backend/app/api/v1/endpoints/predict.py",
    tests: "https://github.com/AnnaramLohith0312/Cardio_Prediction_Algorithm/blob/main/backend/tests/test_predict.py",
  },
  {
    slug: "spotifyiq",
    category: "AI",
    title: "SpotifyIQ",
    summary: "A music discovery app that recommends tracks by sound, artist or mood.",
    question: "Which songs sound alike?",
    role: "I built SpotifyIQ during my AI internship at Corizo. I connected a React interface to a Python recommendation service using FastAPI.",
    decision: "I used K-means to group tracks by audio features. For a song search, the service excludes the original track and ranks others in its cluster by cosine similarity.",
    test: "The API script searches for a track, fetches its details and requests recommendations by track, artist and mood.",
    limitation: "The catalogue limits the results. Two tracks can have similar audio features and still feel very different to a listener.",
    demo: "https://spotify-algorthm.vercel.app/",
    source: "https://github.com/AnnaramLohith0312/Spotify_Algorthm/blob/main/backend/app/services/recommendation_service.py",
    tests: "https://github.com/AnnaramLohith0312/Spotify_Algorthm/blob/main/backend/test_api.py",
  },
  {
    slug: "scamshield",
    category: "Web",
    title: "ScamShield",
    summary: "Suspicious message checks and suggested next steps.",
    question: "Can a checker tell a request for a code from a warning?",
    decision: "“Send me your code” and “Never send anyone your code” both mention a code. Only one asks you to give it away. ScamShield lets someone paste a suspicious message and read a warning with a suggested next step.",
    test: "The rule tests compare a request for a one-time password with a warning about sharing one. Another test checks that a model failure can’t produce a green result.",
    limitation: "The checker can flag patterns. It can’t establish who sent a message. If the checking service times out, the server returns a separate status for an unavailable check.",
    source: "https://github.com/AnnaramLohith0312/scamshield/blob/main/src/app/api/analyze/route.ts",
    tests: "https://github.com/AnnaramLohith0312/scamshield/blob/main/src/lib/rules.test.ts",
  },
  {
    slug: "voca",
    category: "AI",
    title: "VOCA",
    summary: "Career guidance for students and people changing careers.",
    question: "How does a school student choose a career path?",
    decision: "A student choosing subjects and a professional changing careers need different starting points. VOCA asks where each person is in their education or career. If the answer is unclear, it asks a follow-up question before suggesting paths.",
    test: "The test suite checks whether a school student gets subject options and whether someone switching careers sees skills they can carry into a new role.",
    limitation: "The browser stores the recommendations locally. The suggestions give you paths to explore, without predicting a job outcome.",
    source: repo + "/services/resultsService.ts",
    tests: repo + "/test/engine.test.ts",
  },
] as const satisfies readonly Project[];

export const profiles = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/lohithannaram03/" },
  { label: "GitHub", href: "https://github.com/AnnaramLohith0312" },
  { label: "Instagram", href: "https://www.instagram.com/lohith_annaram_/" },
] as const satisfies readonly SocialLink[];
