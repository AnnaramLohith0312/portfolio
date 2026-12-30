# Phase 10 · Journey wall

The home gallery stays a compact preview. Its Journey link leads to the complete wall. Use the card link itself to share a memory. The address bar also follows the open item.

## URLs and history

| URL | Behavior |
|---|---|
| /journey#journey | All prints and the local filmstrip |
| /journey?role=participant#journey | Team Azure |
| /journey?role=visit#journey | IIT Dhanbad |
| /journey?role=organized#journey | Sponsorship Lead print and event clips |
| /journey?role=certificates#journey | VentureX and the Corizo AI and ML internships |
| /journey?role=organized&memory=ai-hack-x-mrdu#journey | Selected print and event story link |
| /journey?memory=auditorium#journey | Auditorium clip, paused |
| /journey/ai-hack-x-mrdu | Role, decision and team credit |

The first role and memory query values are read. Unknown roles resolve to All. An unknown or excluded memory gives a recovery link. Filters and opening a viewer push entries. Previous, Next, arrows and swipes replace the viewer entry. One Back returns to the wall. Escape and Close use the same history path for an in-page opening. Cold links replace the entry with the current filter on dismissal. Native anchors retain modified clicks and server navigation. Without script, the selected content is inline.

React reads search parameters on the request and in the client. The dialog uses native modality, explicit Tab wrapping and focus restoration after history traversal. Opening from a print preserves the scroll offset. A horizontal swipe must exceed 44px and dominate vertical travel. Native video controls retain their own gestures and keyboard behavior. A certificate can be enlarged, panned and fitted. Use the visible controls when reading documents.

## Content and motion

The registry in src/content/wall.ts keeps the home stack independent. For each certificate supply a unique ID, event, role, date, descriptive text, accessible image description, tone and approved local WebP basename. Check redaction before adding anything to public/media. Clips are silent, local and manually started with a poster and descriptive caption. No combined film exists.

Removed the project arrow spin. The project name and text links use ink underlines. Prints rise by at most 4px and metadata changes color on intent. No entrance sequence, parallax, auto-advance, autoplay or animated filter reordering. Reduced motion disables the lift and transitions. The home intro and SpotifyIQ controls remain independent.

## Checks

Run npm run test:journey against port 3060. CAPTURE_DIR selects an existing private capture folder. Use node tests/certificate.mjs against production to check zoom, fit and focus on all three documents. The empty category check ran before documents were added.
