# Phase 08 · In the Making

The server renders the normal hero first. The Intro client component adds a manual trigger and a fixed, silent print layer. One requestAnimationFrame clock drives the entire sequence. No timeline library or scroll interception is required.

| Seconds | Image and movement |
|---|---|
| 0–2.35 | Hold the yellow-check portrait, then widen to Build with a study clip and team print. |
| 2.35–3.98 | Sweep to the Team Azure hackathon print, pause for 750 ms, then move to After Hours. |
| 3.98–5.33 | Push slowly into the three nightlife photos. |
| 5.33–7.37 | Move to Lead in 520 ms and hold on the applause footage and stage group. |
| 7.37–9.12 | Pull back, slide the taped Cinematica Expo entrance print onto the In the Making cover and draw the gold underline. |
| 9.12–10 | Split the cover and align the event print with the live stack. Finish the name and underline. |

The moving wall uses a 500 × 660 design grid scaled to the viewport. The yellow-check portrait is a personal introduction. The adjacent prints and clips provide context without claiming the portrait was taken at a hackathon or the audience member was performing sponsorship work. Both H.264 clips are silent and optional. Failed playback leaves the printed photos in place.

## Readiness and cancellation

Automatic playback requires a fresh foreground navigation, a clear URL without query or fragment, no scroll or user interaction, and no prior offer in local storage. Reduced motion, Save Data, 2G, a short coarse-pointer viewport, or a reported limit of two cores or two GiB prevents automatic playback. The offer flag prevents an automatic retry on the next visit even when the first load was too slow. Only an actual start changes the label to Replay intro.

The controller checks for automatic readiness within 550 ms of navigation. The dynamic timeline module must arrive by 700 ms. Still decoding then gets at most 500 ms, with an outer limit of 1.5 seconds from navigation. Manual playback allows six seconds for images after the module arrives. The normal heading remains visible during preparation. Video readiness never blocks the sequence. The study clip starts fetching at playback and applause three seconds later. A missed playback cue leaves the poster visible. The timeline never starts under reduced motion. Without JavaScript the hero and links remain usable.

Skip is visible immediately. Keyboard intent including Tab and Escape, pointer or touch input, wheel, scroll, window resize, blur, history, visibility changes and unmount cancel the run. No initial focus change or body scroll lock. The controller aborts per-run listeners, clears its readiness timeout, cancels the frame request and releases the video source. The component removes its persistent preference and play handlers on unmount.

## Verification

With the production preview running on port 3060, run `npm run test:intro` in site/. Set CAPTURE_DIR to an existing private directory to save individual frames. Also run `npm run check`, `npm run test:routes` and `npm run test:browser`. Tests use installed Google Chrome. Physical devices, cross-browser timing and final photo credits remain pending.
