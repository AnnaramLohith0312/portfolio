# Phase 15 · Production performance

## How to read the measurements

The two production builds ran on the same local Mac with Next.js 16, webpack, Node 24 and Chrome 159.0.8154.113. The baseline build was bNpxMjVkFt_GVm4hLrwo4 and the revised build was 2cQq1PtIxVFHfXQWYSgQ3. The browser was automated through Playwright and Chrome DevTools Protocol. Results are lab observations for these builds. There is no field sample or 75th-percentile INP estimate.

- Desktop used 1440 × 900 CSS pixels, DPR 1, local networking and native CPU speed.
- Phone used 390 × 844 CSS pixels, touch, DPR 2, fourfold CPU slowdown, 90 ms emulated latency, 4 Mbps down and 1 Mbps up. Neither profile represents a physical handset or a deployed CDN.
- Each build used three sequential cycles of two profiles and six scenarios, 36 navigations per build. Fresh browser contexts isolate cold visits. Server image caches were allowed to persist. Repeat is a new tab in the same context after first visit and one photo change.
- Home is /. First allows the normal intro decision. Skip sends Escape 150 ms after the trigger becomes available. On a constrained visit that can mean interrupting preparation or pressing Escape on a static page. Disabled uses the real reduced-motion path, leaving the HTML, controls and JavaScript available. Case is /work/spotifyiq. Case-disabled uses reduced motion to keep the native radio controls without the optional print turn.
- Initial traffic is recorded until 900 ms after load on desktop or 3.2 s after load on phone, waiting for a running intro to finish. Skip starts that wait after Escape. Counts include same-origin requests, even cache hits and prefetches. KiB are completed CDP encoded transfers including headers. Canceled, incomplete and memory-cache transfers can show zero. The baseline phone fetched poster assets but abandoned the clips before completion. A zero video byte count alone does not prove no video request.
- FCP and LCP are browser paint observations in milliseconds. A full intro can report a poster or title as the largest element. LCP does not describe when the ten-second sequence ends. CLS uses the largest session window without recent input. Long tasks count entries at least 50 ms, including the tested interaction. Interaction is the maximum Event Timing duration with an interaction ID after a scripted Next memory or Rank click, with a 16 ms reporting threshold. It is a diagnostic sample, not INP. Image and video columns are KiB.

## Medians

Each cell is the median of three observations before → after. One number means equal rounded medians.

| Profile | Requests | KiB | Images | Video | FCP | LCP | CLS | Long tasks | Interaction |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| desktop first | 35 → 28 | 1929 → 1320 | 1287 → 690 | 457 | 60 → 72 | 180 → 140 | 0 | 0 | 56 |
| desktop skip | 35 → 27 | 1929 → 1059 | 1287 → 690 | 457 → 196 | 64 → 60 | 164 → 136 | 0 | 0 | 64 → 56 |
| desktop repeat | 22 → 16 | 9 → 1 | 0 | 0 | 68 → 56 | 84 → 56 | 0 | 0 | 56 |
| desktop disabled | 22 → 16 | 270 → 208 | 85 → 37 | 0 | 60 → 80 | 96 → 80 | 0 | 0 | 56 |
| desktop case | 27 → 15 | 240 → 190 | 52 → 27 | 0 | 76 → 64 | 76 → 64 | 0 | 0 | 48 |
| desktop case-disabled | 26 → 14 | 239 → 189 | 52 → 27 | 0 | 56 → 72 | 56 → 72 | 0 | 0 | 56 |
| phone first | 31 → 15 | 1442 → 217 | 1260 → 46 | 0 | 388 → 400 | 776 → 588 | 0 | 1 | 48 |
| phone skip | 31 → 15 | 1381 → 217 | 1199 → 46 | 0 | 388 → 400 | 788 → 588 | 0 | 1 | 48 |
| phone repeat | 34 → 15 | 313 → 1 | 45 → 0 | 262 → 0 | 236 → 244 | 632 → 260 | 0 | 2 | 48 |
| phone disabled | 19 → 15 | 282 → 217 | 100 → 46 | 0 | 388 → 400 | 788 → 592 | 0 | 1 | 48 |
| phone case | 19 → 13 | 182 → 163 | 0 | 0 | 368 → 372 | 368 → 372 | 0 | 1 | 48 |
| phone case-disabled | 18 → 12 | 181 → 162 | 0 | 0 | 368 → 372 | 368 → 372 | 0 | 1 | 48 |

## Interpretation and outstanding costs

The phone first visit transferred 85% less and LCP fell by 188 ms. The automatic sequence had timed out in all three original phone runs, then played on all three return visits. In the revised phone runs the site instead offered Play and skipped automatic loading. All three cold desktop visits retained the ten-second sequence. Escape prevented the later applause download, but a fast desktop had already fetched the study clip. A complete desktop visit still transferred about 1.29 MiB including the intro.

All measured LCP medians fell below 2.5 seconds. CLS was zero in every run. No font requests, WebGL contexts or idle application frame callbacks were observed. The largest recorded interaction duration went from 64 to 56 ms. The field target of 200 ms INP at the 75th percentile remains unverified.

Some timings rose. First-visit FCP increased 12 ms on each profile. SpotifyIQ phone LCP rose by 4 ms and desktop reduced-motion case LCP by 16 ms. The longest observed phone task rose from 117 to 126 ms. Phone task counts did not improve. Home HTML grew 14 gzip bytes. With three runs per condition it is unclear which small differences will persist. Retest hydration on physical phones and measure first navigation latency on a deployed origin before making further prefetch decisions.

## Shipped assets

| Static entry | Home before | Home after | SpotifyIQ before | SpotifyIQ after |
|---|---:|---:|---:|---:|
| JS | 154925 | 150883 | 156103 | 147547 |
| CSS | 11934 | 10381 | 8823 | 8823 |
| HTML | 8608 | 8622 | 4569 | 4467 |

Bytes are sums of individual gzip sizes from HTML references, excluding the legacy nomodule polyfill, optional chunks and route prefetch. The new intro timeline costs 2,225 gzip bytes only when requested. The existing print turn is 374 gzip bytes. Both builds use local system fonts. Runtime dependencies were already limited to Next, React and React DOM. No removable WebGL or animation library was installed.

## Changes and tradeoffs

- Only the active hero image gets high fetch priority. Back sheets request 128 CSS pixel thumbnails. Gallery photos retain native lazy loading with low priority. The three phone stack images now use about 46 KiB on a cold load. The aspect-ratio print grid, intrinsic footer dimensions and still backgrounds keep layout space reserved.
- The landing frame and stage cutout reuse the active stage image on first play. The bridge uses a 640px derivative. Study loads at the start of playback, applause at three seconds. A late video leaves its poster visible. A slow startup keeps the static introduction and manual Play button. No video is required to render the name. The offered flag avoids an automatic playback retry when the next navigation is faster.
- The full journey viewer lives on its own route. A separate footer print component avoids importing the home entry into the case. Header, back and contribution links no longer prefetch pages by default. This exchanges speculative bandwidth for a possible wait on the first navigation. The desktop browser can still fetch the nearby 384px footer image on SpotifyIQ.
- The physical print effect is CSS. No 3D engine, WebGL canvas or continuous idle loop is required. The probe counts WebGL context requests and application animation frame callbacks for 350 ms beginning half a second after interaction. This short sample cannot rule out later background activity.

## Repeat

Run these commands in site/. Use a separate terminal for the tests after starting the production server. For a fresh comparison, retain the same harness across builds and start the first measurement on the unmodified app. Keep the output outside public and version control. The original private evidence lives in the phase-15 folder.

```sh
NEXT_TELEMETRY_DISABLED=1 npm run check
npm start -- --port 3060
```

```sh
mkdir -p ../.portfolio/phase-15
node tests/performance.mjs ../.portfolio/phase-15/recheck.json
node tests/perf-summary.mjs ../.portfolio/phase-15/before.json ../.portfolio/phase-15/recheck.json
npm run test:media
npm run test:intro
node tests/showcase.mjs
```

Use an idle machine and leave the test tabs alone. The summary checks three samples per cell, a 2.5 s median lab LCP, CLS at most 0.1, zero sampled idle frames and WebGL requests, no downloaded fonts or repeat/disabled video requests and initial JS within 1 KiB of baseline. Rounded median transfer ceilings are 1,550 KiB for desktop first/skip, 400 for throttled phone first/skip, 64 for repeat, 310 for motion-disabled home and 260 for the case. These limits are specific to the stated fixture. Review the trace before interpreting a failure on different hardware.
