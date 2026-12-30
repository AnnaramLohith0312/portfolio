# Phase 14 · Responsive review

Chrome 159.0.8154.113 on macOS through Playwright. CSS pixels, touch emulation, production build, real local media. Each row covers nine routes at the listed viewport and its rotation. The two tablet orientations share one pair. This gives 14 distinct sizes and 126 route checks.

| Browser | Portrait ↔ landscape | Route and finding | Result and evidence |
|---|---|---|---|
| Chrome | 320×568 ↔ 568×320 | Home controls below fold, landscape menu too tall. Certificate Fit cropped the page. | Arrows flank the portrait print. Two-column landscape menu and certificate fit. Controls end at 565 and 299px. See home-320x568.png and dialog-568.png. |
| Chrome | 360×800 ↔ 800×360 | Hero delayed access to arrows. Work Reset target narrow. | Arrows end at 786 and 340px. Reset at least 44px square. See home-360x800.png and matrix.json. |
| Chrome | 390×844 ↔ 844×390 | Tall stack and keyboard pressure on search and inquiry. | Arrows end at 821 and 357px. Inputs retained focus in a contracted viewport. See keyboard-height.png and safe-landscape.png. |
| Chrome | 430×932 ↔ 932×430 | Check caption and portrait spacing against wider phones. | Controls end at 840 and 378px. See home-430x932.png and home-932x430.png. |
| Chrome | 768×1024 ↔ 1024×768 | Long synthetic project token exceeded column. | Title wraps within grid. Controls unchanged at 541 and 602px. See matrix.json and stack-768.png. |
| Chrome | 900×1440 ↔ 1440×900 | Preserve two-column hero and long project row. | No overflow. 1440px capture byte-identical. See home-1440x900.png. |
| Chrome | 1080×1920 ↔ 1920×1080 | Check copy measure and seal position at maximum width. | Existing 1280px wrap and 23em hero copy limit retained. Controls end at 623 and 807px. See home-1920x1080.png. |

The matrix covers /, /work, /work/cormetrics, /work/spotifyiq, /work/voca, /work/scamshield, /journey, /journey/ai-hack-x-mrdu and /contribute. Screenshots use a returning visit so the intro does not cover the first frame. The before and after folders and index are in the private Phase 14 record.

## Repeat

From site run npm run check and npm start -- --port 3060. In a second terminal run npm run test:responsive and npm run test:touch. Set CAPTURE_DIR to an existing private directory to save evidence. BASELINE=1 records findings without failing the final layout assertion. Omit it for verification. Use npm run test:browser for menu dismissal, project navigation and focus, and npm run test:journey for viewer controls and restoration.

The layout sweep checks document width, heading and card bounds, primary target size, name underline, memory controls, the mobile menu and a temporary long title. The touch suite checks mobile selection, rotation, native disclosure controls, certificate zoom and fit, DPR 1→2→3, 2× visual viewport zoom and a separate 200% root font overflow check. It simulates 47px top and 34px bottom safe areas and horizontal 48px landscape insets. Search and a mock inquiry use a viewport shortened to 380px high with the focused field scrolled into view. No live submission occurs.

Coarse pointers on small screens use simpler shadows and skip the grain overlay. Short touch screens wait for an explicit intro request. No page-wide horizontal clipping was added. A real soft keyboard, browser toolbar movement, physical cutouts, Safari and Firefox remain untested. The zoom simulation does not cover native browser text scaling preferences.
