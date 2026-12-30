# Search visibility and link sharing

## Route audit

All nine clean routes returned HTTP 200 and distinct titles and descriptions on direct entry with JavaScript disabled. The release build uses each path as its own canonical and Open Graph URL. Each card below is served from /share/ as a 1200 × 630 PNG with Open Graph and Twitter alt text. The exact copy lives in [search.ts](../src/content/search.ts).

| Path | Page title | Card |
| --- | --- | --- |
| / | Lohith Annaram — AI & full-stack developer in Hyderabad | home.png |
| /work | AI and web projects · Lohith Annaram | work.png |
| /work/cormetrics | CorMetrics · Lohith Annaram | work-cormetrics.png |
| /work/spotifyiq | SpotifyIQ · Lohith Annaram | work-spotifyiq.png |
| /work/scamshield | ScamShield · Lohith Annaram | work-scamshield.png |
| /work/voca | VOCA · Lohith Annaram | work-voca.png |
| /journey | Hackathons, studies and internships · Lohith Annaram | journey.png |
| /journey/ai-hack-x-mrdu | AI HACK × MRDU 2026 · Lohith Annaram | journey-ai-hack-x-mrdu.png |
| /contribute | Contribute to a project · Lohith Annaram | contribute.png |

- Work and Journey query variants return 200 with noindex and use the clean archive canonical in production. Fragments stay on their parent page. Only clean routes enter the sitemap.
- /work/draft, /work/workcred and /missing returned 404 with “Page not found · Lohith Annaram”, noindex, a link to work and no canonical or share image.
- /api/contact always carries a noindex response header. The sitemap excludes endpoints, assets and draft projects.
- The homepage Person JSON-LD uses the public name, city and three confirmed profile URLs. The homepage URL appears only on release. Project credits remain limited to confirmed roles. VOCA credits the case study author.
- The favicon and cards use the LA wordmark and site palette. No photographic permissions are required for the cards. Regenerate with npm run cards after changing the copy, then review the PNGs.

## Release switch

Leave PORTFOLIO_INDEXING and PORTFOLIO_ORIGIN empty on every preview. Default builds disallow crawling, return noindex and nofollow in HTML and X-Robots-Tag, omit canonical and public social URLs, and return 404 on /sitemap.xml. Local PNGs are available for review.

After the owner confirms the public domain, media permissions, credits and release, set PORTFOLIO_ORIGIN to the bare HTTPS origin and PORTFOLIO_INDEXING to production only in the production environment. Keep the settings consistent at build and start. Rebuild from site/ for each environment. Never promote an indexable build to a preview. Vercel preview environments also force indexing off. No request host or contact setting supplies the domain.

Restrict private previews at the host with access controls. Crawlers can ignore directives and blocked crawlers may never see noindex. Keep unapproved assets, raw evidence, secrets and personal records outside public files and client code. Review the existing gallery and voice permissions before any release.

## Verification

Run npm run check, then npm start -- --port 3060. In another shell run npm run test:routes and npm run test:seo. The latter uses local Chrome with scripts disabled. Set SEO_OUTPUT to a private folder outside site/ to save four screenshots and response bodies. For a configured release build run EXPECT_ORIGIN="$PORTFOLIO_ORIGIN" npm run test:seo against that local server. Check the deployed origin, redirects, access controls, crawler headers and external share previews separately after release authorization.
