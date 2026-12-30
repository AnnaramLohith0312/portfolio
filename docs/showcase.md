# SpotifyIQ · Song recommendations

The layered prints on /work/spotifyiq show how the service filters candidates by cluster and ranks them by cosine similarity. Both are labeled process illustrations. The case uses the original PrintScene component. Run node tests/showcase.mjs for the interaction suite and node tests/measure-case.mjs for current artifact sizes.

## Historical Phase 09 prototype

The following measurements and specimen details describe the retired WORKCRED route only.

### WORKCRED · From draft to review

The two prints explain what changes on submission. A complete profile and attached document belong to the draft. A server timestamp and submitted status establish receipt. A reviewer still has to assess the evidence. The case links to the service and its tests.

## Decision

Keep CSS perspective. A single sheet turning a few degrees does not need a separate renderer, texture copies, or an animation loop. The 1000px perspective, separated paper planes, shaded edges and contact shadows give depth. Switching a radio changes the readable print immediately. The optional 420ms turn peaks at 11 degrees. There is no canvas, pixel buffer or device pixel ratio multiplier. No Three.js package was added. This is a design decision based on the measured CSS solution, not a benchmark of a second implementation.

## Reuse

PrintScene accepts an eyebrow, a title and two steps. Each has a label, caption and printable React node. Native radio controls support touch, click, Tab and arrow keys. CSS :has selects the matching caption and print without hydration. Browsers without :has show both records. Reduced motion removes the tilt and backing sheets. The production version uses a labeled process illustration with no personal data. Only development adds the fictional applicant and specimen label. Neither version represents an actual application screenshot.

Replace the RecordPrint nodes in WorkcredFlow with approved images at their intrinsic dimensions and descriptive alt text when available. Keep both captions outside the image. Use the same fictional application for both captures. Omit real identity information.

An observer imports turn.ts within 180px of view for suitable clients. Another limits the change listener to actual visibility. Hidden tabs, leaving the viewport, reduced motion and unmount cancel the animation and detach the listener. Unmount also disconnects both observers. No idle frame callbacks. Save Data, two or fewer reported cores, unsupported features or import failure retain the static interaction.

## Production build measurements

Run node tests/measure-case.mjs from site after npm run build. Optionally pass the emitted turn chunk path as a further argument. Counts use unique static JS and CSS references in prerendered WORKCRED HTML, including preload and legacy references. Each file is gzipped independently with Node defaults. These are artifact sizes, not network transfers. HTML includes embedded route data. The optional chunk is counted separately.

| Artifact | Before bytes | After bytes | Before gzip | After gzip | Gzip change |
|---|---:|---:|---:|---:|---:|
| JS | 601939 | 603852 | 189031 | 189795 | +764 |
| CSS | 21557 | 24842 | 6581 | 7843 | +1262 |
| HTML | 12501 | 16217 | 3296 | 3968 | +672 |
| Optional turn | 0 | 595 | 0 | 374 | +374 |

The referenced assets and HTML grew by 2698 compressed bytes, or 3072 with the optional turn.

## Verification

Run node tests/showcase.mjs against the local production build on port 3060. For the development server use SPECIMEN=1 PORT=3061 node tests/showcase.mjs. Set CAPTURE_DIR to an existing private folder for screenshots. Chrome exercises desktop keyboard operation and offscreen cancellation, 390px touch with WebGL blocked, 320px reduced motion and 768px without script. The context-loss check uses WEBGL_lose_context on a detached test canvas and switches steps during loss. The application never owns a WebGL context. Recreating a GPU renderer is therefore unnecessary. Physical devices and other browser engines remain untested.
