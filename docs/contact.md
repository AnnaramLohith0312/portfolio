# Contact and collaboration

Every footer renders LinkedIn, GitHub and Instagram without JavaScript. Website and AI service examples lead to SpotifyIQ and CorMetrics. The topic links use #contact-website, #contact-ai, #contact-hiring and #contact-collaboration. No personal fields are placed in a URL.

## Optional email

Leave the four variables unset for social contact only. To enable the form, use a private .env.local based on .env.example or the host's server environment and restart the Node server. Never prefix these values with NEXT_PUBLIC_. Do not commit a filled template.

| Variable | Value |
|---|---|
| CONTACT_ORIGIN | Exact canonical HTTPS origin, including any nondefault port, without a path or trailing slash. HTTP allowed only on localhost or 127.0.0.1. |
| CONTACT_FROM | Plain sender address on a domain authorized for the Resend account |
| CONTACT_TO | Single private destination mailbox |
| RESEND_API_KEY | Private sending key restricted to the intended domain |

GET /api/contact returns only an availability flag. The site keeps the social links if the configuration is incomplete or the request fails. Presence checks cannot verify provider credentials. Use a single canonical origin. POST accepts same-origin JSON only. The API restricts the body to 16 KiB, name to 80 characters, reply email to 254 and message to 2,000. It accepts only the four known topics. The visitor address is used for replies. The sender and destination are fixed on the server.

Only a successful provider response with a nonempty message ID clears the draft. Acceptance does not guarantee inbox delivery. The provider timeout is six seconds and the browser waits ten. After an uncertain result, the visitor can retry unchanged after a minute or use LinkedIn. Closing or reloading the page loses the draft. See the [Resend send endpoint](https://resend.com/docs/api-reference/emails/send-email) and [retry keys](https://resend.com/docs/dashboard/emails/idempotency-keys).

## Operational limits

The app writes no inquiry records or message logs. The provider and destination mailbox receive the content. Disable request-body capture in hosting logs and monitoring. In-process controls use keyed fingerprints and timestamps, with one attempt per reply address per 30 seconds, ten total per minute and a ten-minute duplicate window after acceptance. Concurrent duplicates are blocked. The same payload uses the same provider key across retries, including after a restart. The local counters reset on restart and are independent per instance. For a public multi-instance deployment enforce shared rate and request-size limits at the edge. Never trust an arbitrary forwarded IP header.

## Repository review

On 30 December 2026 all four public repositories had issues enabled. Their main trees contained root READMEs and the linked test files. No project-specific contribution guide or license was identified. Links are for reading. Discuss proposed code contributions with the owner first. CorMetrics and VOCA describe setup. SpotifyIQ uses machine-specific directories, so substitute the local checkout paths. ScamShield has generic framework notes. These instructions were inspected, not executed. Recheck visibility, archive status, issue settings, license, guide and test paths before adding or changing actions.

## Local checks

Run npm run check, then npm start -- --port 3060 with delivery disabled. Run npm run test:routes, node tests/contact.mjs and npm run test:browser in a second terminal. The contact browser suite requires the disabled preview. It intercepts the configuration and submission requests for the form scenarios. The server tests in tests/contact.test.mjs inject a mock sender. Neither suite sends email. Set CAPTURE_DIR to an existing private directory for screenshots.

The professional address annaramlohith4@gmail.com is intentionally public on every page. The mailto link opens a visitor’s email client. It does not set the private provider destination or enable form delivery.

Set CONTACT_DISABLED=1 and restart to disable delivery even with all settings present. Both availability and submission honor the switch.
