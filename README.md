# In the Making · Lohith Annaram

The application root is the folder containing this README. The portfolio includes a silent, skippable intro, four case studies, searchable work, a Journey gallery, event films, contribution guides and contact links.

**Local review only.** See the [launch checklist and rollback plan](docs/release.md), [privacy inventory](docs/privacy.md) and [search release switch](docs/search.md). Keep source evidence, original media, private reports, credentials and draft content outside this application.

## Start here

Verified with Node 24.13.0, npm 11.6.2 and Next.js 16.5.3. Use Node 24.13 or later in the 24 series. Run commands from this directory. In a fresh checkout run `npm ci`, then `npm run dev` for [development](http://127.0.0.1:3000/). No secrets or external accounts are needed.

For an isolated production-style preview on macOS, use a free port and a fresh directory. This keeps the current dependencies, .next, local environment files and running server intact. The build includes the tests because prebuild runs them.

```sh
set -e
candidate=$(mktemp -d /private/tmp/lohith-preview.XXXXXX)
echo "$candidate"
cp -R src tests scripts public package.json package-lock.json tsconfig.json eslint.config.mjs postcss.config.mjs next.config.ts "$candidate/"
cd "$candidate"
unset PORTFOLIO_ORIGIN PORTFOLIO_INDEXING CONTACT_ORIGIN CONTACT_FROM CONTACT_TO RESEND_API_KEY ASK_LOHITH_DISABLED
export CONTACT_DISABLED=1 NEXT_TELEMETRY_DISABLED=1
npm ci --no-audit --no-fund
npm run check
cat .next/BUILD_ID
npm start -- --port 3180
```

If using the populated local project cache on this Mac, the verified install command is `npm ci --offline --cache /private/tmp/lohith-npm-cache --no-audit --no-fund`. Use it in place of the install line above. Run `npm audit` separately when registry access is available. A fresh clone on another machine needs its own install.

Open [the isolated home](http://127.0.0.1:3180/) or [direct VOCA](http://127.0.0.1:3180/work/voca) while that server runs. Use Control-C to stop it. The working copy’s existing [preview](http://127.0.0.1:3060/) uses port 3060.

## Verify a candidate

From a second terminal, change to the printed candidate directory first. The included Playwright tests use installed Chrome. Keep contact delivery off. These commands test loopback only.

```sh
export PORT=3180
npm run test:routes && node tests/launch.mjs && npm run test:release
npm run test:intro && npm run test:journey && node tests/contact.mjs
npm run test:privacy && npm run test:seo
```

The first group checks direct entry, profile links, missing portraits, contribution setup, filters, history, intro interruption, invalid routes and mocked provider failure. The second covers playback, gallery navigation and contact recovery. The last expects preview indexing protections and delivery disabled. Additional checks include `npm run test:responsive`, `npm run test:touch` and `npm run test:a11y`. For supported Playwright installations use `ENGINE=firefox npm run test:release` or `ENGINE=webkit npm run test:release`. The legacy rope test expects port 3060.

## Edit without changing the layout

### Add a hackathon to Journey

1. Confirm role, event name, date, permission and credits. Export one metadata-free WebP at most 400 KiB to public/media. Keep IDs, badges and private details out of the derivative.
2. In [wall.ts](src/content/wall.ts) append a record to `photos`. Use the following shape only after replacing every example field with reviewed information. Use `participant` for attendance as a competitor and `organized` for confirmed organizing work. Keep IDs unique. The art key matches the filename without .webp.

```ts
{
  id: "event-slug", category: "participant", date: "Confirmed date",
  title: "Event name", role: "Participant", description: "What I worked on with the team.",
  art: "event-slug", alt: "Describe the activity visible in the photograph.", tone: "mint"
}
```

3. The wall, filter and viewer read this list. Check `/journey?role=participant&memory=event-slug#journey`. Keep the three hero prints in [memories.ts](src/content/memories.ts) stable. The separate timeline in [Archive.tsx](src/features/journey/Archive.tsx) is curated manually.
4. Review the resulting image and category totals in tests/archive.mjs and tests/journey.mjs. Update exact counts only for the actual new record. Verify order, keyboard navigation and no-script rendering.

### Change the featured project

To lead with VOCA on the homepage, replace `projects.map` in [page.tsx](src/app/page.tsx) with `[...projects].sort((a, b) => Number(b.slug === "voca") - Number(a.slug === "voca")).map`. Keep the existing callback and markup. Choose another approved slug from [published.ts](src/content/published.ts) by changing both occurrences. This preserves the archive, contribution and sitemap order. Verify the first card and its destination at phone and desktop widths. See [architecture](docs/architecture.md) for adding a new slug.

### Replace an illustration

For the header character, export an approved transparent 1200 × 48 WebP sprite sheet with 25 consecutive 48 × 48 cells matching the existing frame order, padding and baseline. Replace only public/media/mini-lohith.webp. Preserve the decorative empty alt, square viewport and CSS animation steps. Verify idle, walk, jump and reduced motion with `node tests/mini.mjs`. The rope uses its own drawing code. For the intro cover, replace public/media/cinematica-expo.webp with an approved 900 × 1200 derivative of the same subject, check the crop on both screens and run `npm run test:intro`. Update the description if the subject changes. Never substitute a speaker photo for Lohith.

After edits run `npm run check` in a fresh candidate and repeat the relevant browser checks. See [routes](docs/routes.md), [intro](docs/intro.md), [contact](docs/contact.md), [accessibility](docs/accessibility.md) and [responsive layouts](docs/responsive.md).
