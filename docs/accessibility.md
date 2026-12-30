# Phase 16 · Accessibility review

30 December 2026 · Local production build · WCAG 2.2 AA target. This review covers sampled states and does not establish conformance.

## Automated route log

Playwright drove Chrome 159.0.8154.113 with reduced motion at 320×900 and 1440×900. axe-core 4.14.1 ran its WCAG A and AA tags through 2.2 plus best practices. Each row passed at both widths with zero reported violations, one header, main, footer and h1, and no measured page or sampled component overflow after doubling the root font size. The font probe runs after each scan. The inquiry endpoint was mocked as enabled. Additional interaction checks below are separate from the two-width scans.

| Route or state | Evidence beyond the shared scan |
| --- | --- |
| / | Expanded service and first Q&A answer. First Tab interrupts the opening and lands on Skip. Enter moves to main, then Tab reaches Explore my work. Memory controls update the output. |
| /work | At 320px Escape returns to the menu summary. Tab reaches search and Enter submits. |
| /work?q=nomatchingexample | Zero-project status rendered. The reset action fits with enlarged text. |
| /work/cormetrics | Heading outline and landmark counts recorded. |
| /work/spotifyiq | Right arrow selects Rank. The accessibility tree contains cosine similarity and excludes the duplicate process print. The selector also works without JavaScript or graphics acceleration. |
| /work/scamshield | Heading outline and landmark counts recorded. |
| /work/voca | Browser suite completed a no-script archive round trip. |
| /journey | Team Azure opened by keyboard. Forward and reverse Tab stayed inside. Arrow to IIT Dhanbad then Escape returned to Team Azure. Filters and browser history also exercised. |
| /journey/ai-hack-x-mrdu | Gallery story destination and page hierarchy checked. |
| /contribute | Project-specific link names and heading levels reviewed. |
| /work/missing | Missing project page scanned with its own title. |
| /journey?memory=team-azure | Blocked image requests left descriptive fallback and rainwater story available. Escape focused the originating card. |
| /journey?memory=corizo-ai | Certificate viewer scanned. All three documents tested for enlarge, fit and Escape. On VentureX, Tab reaches the enlarged region and arrows do not switch memories. |
| /journey?memory=auditorium | Silent video dialog scanned. Gallery suite exercised playback and error recovery. |

The baseline had 22 instances of the same home-link label mismatch. The name now includes the visible initials. At 320px and doubled root size, home exceeded the viewport by 20px and empty results by 2px. Both now fit. The journey strip also wraps within its cards.

## Interaction regressions

Keyboard-only scripts use Tab, Shift+Tab, Space, Enter, arrows, Escape and typing. The first opening uses normal motion. Reduced motion, deep links, disabled scripting, delayed media and intro cancellation have dedicated coverage. The Q&A search exposes result counts or a contact fallback and restores focus on Escape. The services links no longer prefetch cases when focus moves around the offline panel.

At /#contact the mock form keeps focus at the first invalid field, retains the draft after a simulated timeout, and leaves the submit control focused with a status message. Separate tests cover fallback links, provider acceptance and no-script contact. No live inquiry was sent. DOM assertions cannot confirm spoken announcements.

## Manual assessment of code, logs and captures

- Reviewed heading sequences, repeated link names, gallery descriptions and certificate alternatives. The gallery link retains its visible metadata and title. The visual seal and duplicate scene are decorative. Both SpotifyIQ steps explain the method in HTML.
- The scanner requested review of arrows, the seal, print contrast and video captions. Previous and Next memory have explicit names and decorative arrow glyphs. Silent gallery footage has adjacent descriptions and native controls. The intro has a sequence description. Asset tests check silent clips. Reassess captions and audio description if media changes.
- Reviewed screenshots of 3px focus outlines on the paper hero, dark Team Azure card and mint Rank control. Calculated solid token ratios using relative luminance. Green on paper measures 5.09:1, gold on night 12.65:1 and ink on mint 11.82:1. White on cobalt measures 8.01:1, ink on orange 5.72:1, ink on paper 15.83:1 and cobalt on print 7.82:1. Token ratios do not measure every gradient pixel or transient frame.
- The below-24px bounding box check identified CorMetrics and SpotifyIQ inline in prose. These fit the inline text exception for target size. No other small controls were flagged in the sampled states.

## Repeat

From site run `npm run check` then `npm start -- --port 3060`. In another terminal in site with Chrome installed run the following.

```sh
npm run test:a11y
npm run test:routes
npm run test:browser
npm run test:intro
npm run test:journey
node tests/showcase.mjs
node tests/certificate.mjs
node tests/contact.mjs
node tests/ask.mjs
npm run test:responsive
npm run test:touch
```

Set AUDIT_LOG to a private JSON file and CAPTURE_DIR to an existing private directory for the accessibility suite to save results. Keep these outside public assets.

## Pending human checks

Use VoiceOver with Safari and NVDA with Firefox to check landmark and heading navigation, the skip destination, memory announcements, dialog boundaries and return, certificate panning, media controls, search feedback and failed submission speech. Repeat on physical phones with VoiceOver and TalkBack. Verify actual browser zoom at 200% and 400%, high contrast themes and touch accuracy. Root font emulation and accessibility snapshots cover only part of this work.
