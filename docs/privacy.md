# Privacy and production checklist

## Data flows

| Feature | Information and destination | Controls |
|---|---|---|
| Pages and media | The host receives normal requests, including IP address, user agent, page and media URLs. Optimized images are served by Next. | Host only the app. Disable body capture, limit URL logging and restrict preview access at the host. |
| Work and Journey | Search terms, categories and memory selections appear in URLs, browser history and potentially host logs. | Use public terms only. External links receive no referrer. Query variants remain outside the sitemap. |
| Intro and rope | Two local storage preferences remember the intro offer and mute state. Audio uses local recordings. | No microphone access, account or tracking identifier. Site data can be cleared in browser settings. |
| Contact | Every page checks same-origin availability. If enabled, name, reply address, topic and message go to the server and through Resend to the owner’s inbox. Provider and mailbox retention apply. | Set CONTACT_DISABLED=1 or omit any required setting. Restart the service. Confirm the API returns enabled false, no form appears and LinkedIn and email remain. |
| External links | Code, demos and profile links lead to third-party sites. Email links open the visitor’s mail application. | HTTPS destinations and the selected public mailbox only. No external embeds, tracking scripts, analytics provider or site-issued cookies observed. |
| Ask Lohith | Prepared answers and in-memory search in the browser. No remote AI or query storage. | Set ASK_LOHITH_DISABLED=1 at build and runtime to remove the panel and its navigation entry. |
| Public files | WebP photos and certificates, silent MP4 clips, processed WAVs, share PNGs and the icon are retrievable and copyable. | Consent and credit review applies even to files outside navigation. No résumé, original archive or private evidence download. |

## Release gates

- [ ] Obtain and apply outstanding media credits and footage permissions. Review all final frames, badges, screens, bystanders, voice and certificate rights. Withhold or replace any unclear item before upload.
- [ ] Confirm the production hostname, HTTPS redirects, access controls, short log retention, edge rate and size limits, and CDN behavior. Use a clean build from site/ only. Keep source, environment files, server bundles, traces, test results and private notes off public storage.
- [ ] Keep the [search release switch](search.md) off until authorization. Robots rules do not protect a preview. Require host authentication for restricted previews.
- [ ] Leave delivery disabled until the provider account, authorized sender, mailbox access and retention are confirmed. See [contact controls](contact.md). No live delivery is needed for local QA.
- [ ] Check headers and remeasure latency on the intended host. Use HTTPS-only HSTS at the edge after confirming the domain. Avoid caching nonce-bearing HTML or replaying a nonce across responses. Static assets can still be cached.

## Implementation and retests

Each document receives a fresh script nonce through src/proxy.ts. Production scripts are local or carry the nonce. Inline script handlers, third-party connections, frames, objects and foreign form targets are blocked. Inline styles support motion and no-script layout. Development alone permits evaluation and WebSockets. HTML renders per request. Serve through Next with its proxy, never by copying the build directory into a static file host.

The contact route owns environment access. It uses exact origin, JSON, size, field and topic checks, plain text, fixed recipients, timeouts and generic responses. Local rate and duplicate controls reset per instance. Use shared limits before enabling production delivery. No message body logging was found in the application.

Run npm audit, npm run check and npm start -- --port 3060. In a second shell run npm run test:privacy on the unconfigured preview, npm run test:routes, npm run test:seo and npm run test:release. Repeat the privacy test with the same opt-out settings at build, start and test time. The test expects delivery disabled. It checks common private markers, external requests, headers, policy violations and fallback links. Manual review remains necessary.
