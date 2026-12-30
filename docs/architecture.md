# Architecture decisions · Phases 06–07

## Application boundary

Use site/ as the sole application and build root. Keep all private planning material in the enclosing workspace. No links or file reads from the parent at runtime. Never serve the workspace root. Only approved, scrubbed derivatives belong in public/media. Keep robots set to noindex until a release review. Indexing directives are not access controls.

## Runtime and tooling

- Next.js 16.5.3 App Router and React / React DOM 19.3.1 render document HTML per request for fresh CSP nonces. The icon, robots and sitemap routes are generated at build time. Server components render the core content. The archive filters on the server. Small client components handle menu dismissal, manual memories and contextual case returns. No database or remote service is required.
- npm locks exact dependency versions. Node 24.13 runs the TypeScript-backed content tests through its built-in test runner. Use one npm lockfile.
- Next’s Webpack flag is explicit in dev and build. The local environment denied the temporary port required by Turbopack’s CSS worker on two attempts. Webpack compiled the same Tailwind CSS 4.3.5 and PostCSS setup. No separate bundler package was added.
- TypeScript 5.9.3 uses strict mode, exact optional properties and checked indexed access. ESLint 9.39.5 runs Next’s version-matched Core Web Vitals and TypeScript presets. npm flags ESLint 9 as unsupported. The installed React, import and JSX accessibility plugins declare peer ranges through 9. Review this toolchain when the plugins support a newer major. Do not force peer resolutions.
- The token sheet is an exact local copy of the approved design values. Use src/styles/tokens.css for application changes. Keep source and specimen synchronized during future design reviews. Tailwind scans src only. System fonts avoid network loading.

## Content boundary and routing

The six contracts cover Project, Achievement, Experience, Media, SocialLink and Service. CorMetrics, SpotifyIQ, ScamShield and VOCA are allowlisted. Public profile links and photographic memories are separate records. The published module is an explicit build input. Never import a mixed list of drafts and filter it in a component. Treat every field in that module as public. Raw evidence and approval records stay outside the app.

A new case requires cleared copy, an entry in published.ts and a corresponding exact slug in allowedSlugs. Update the expected slug set in the tests in the same change. The current validator enforces a one-to-one match, a 25-word card limit, required text and HTTPS evidence links under the supplied GitHub account. It cannot grant publication rights or check authorship. Team and role fields are optional until confirmed. Social destinations are checked by tests.

generateStaticParams enumerates the allowlist. dynamicParams is false. Exact lookup and notFound provide the same boundary for metadata and rendering. See [the route map](routes.md) for the current navigation and return behavior. The intro, live demos and contact delivery remain outside this phase.
