# Phase 07 · Route and content map

| URL | Rendered content | Main destinations |
|---|---|---|
| / | Name, introduction, photo selector, role strip, selected projects, journey, studies, internship, services and contact | #work, #journey, #services, #contact |
| /#work | Four project links in editorial order | Permanent case URLs, archive and contribution page |
| /work | Server-rendered search and category filter with reset and empty state | /work?type=Web, /work?type=AI, /work?q=VOCA |
| /work/cormetrics | Screening model and limitations | Live app, prediction endpoint and tests |
| /work/spotifyiq | Recommendation workflow and interactive prints | Live app, ranking code and API checks |
| /work/scamshield | Message checks, failure handling and limits | GitHub analysis route and rule tests |
| /work/voca | Career-stage guidance and local results | GitHub results service and engine tests |
| /#journey | Team Azure, IIT Dhanbad and AI HACK X MRDU photographs | /journey, /journey/ai-hack-x-mrdu |
| /journey | Biography, [memory wall](journey.md), filmstrip, studies and internship | #ai-hack-x-mrdu and event detail |
| /journey/ai-hack-x-mrdu | Team Azure context, sponsorship decision and team credit | Organized wall, auditorium clip and /work |
| /#ask | Optional [prepared questions](ask.md) | Project cases, memories and contact |
| /#services | Inquiry prompts tied to screening and recommendation examples | SpotifyIQ, CorMetrics and LinkedIn |
| /contribute | Proposal example, README, issues and test links | Public repositories and LinkedIn |
| #contact on all routes | [Topic selector, email links, optional form and profiles](contact.md) | LinkedIn, GitHub, Instagram, contribution page and top |
| /api/contact | GET availability, POST validated delivery | LinkedIn fallback |
| Unknown case slug | HTTP 404 | /#work |

## Interaction contracts

The desktop header uses home anchors for Work and Journey and page links on inner routes. The mobile disclosure includes both types on home. Close with Escape, activation, outside press or focus leaving the menu. Escape returns focus to the summary. Contact stays visible outside the menu.

The front print starts at Sponsorship Lead. The two buttons accept Enter and Space. Left and right arrows move when focus is within the selector. Horizontal swipes must exceed 44px and dominate vertical travel. The caption and polite position update together. The static gallery remains available with scripting disabled. Photographs are for local review pending credit lines. The optional home introduction is documented in [intro.md](intro.md).

The archive uses a GET form. Query and category combine, including on a cold load. Web includes ScamShield. AI includes CorMetrics, SpotifyIQ and VOCA. Project rows perform document navigation so native Back can restore the list. Back to work uses browser history for same-origin archive arrivals and a home work fragment for direct case entry. Without scripting, use browser Back for exact archive state. Screen names and case metadata use permanent, unfiltered URLs.

## Verification

Start a production build on port 3060 as described in the README. Run npm run test:routes for HTML and fragment checks, then npm run test:browser with Google Chrome installed. CAPTURE_DIR can point to an existing private directory for full-page home and VOCA images at 390 and 1440px. Neither suite submits anything to a live external service. External link hosts and selected source hrefs are checked without contacting the destination.
