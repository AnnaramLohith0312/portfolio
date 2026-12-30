# Release runbook

**Hold public release.** Local testing is complete. No host, audience, Git branch, production origin or previous deployment is confirmed. The owner must authorize a specific target and audience before any upload. DNS changes, public launch and enabling delivery need separate approval.

## Candidate and hosting

- [ ] Identify the reviewed source and intended branch. In a Git checkout run `git status --short --branch` and `git rev-parse HEAD`. Reconcile unexpected changes and record the reviewed revision. For a local archive record its verified checksum. Keep the kit, private ledger, logs and raw assets outside the upload.
- [ ] Review permissions for group photos, clips and audio, the Cinematica cover, voice, internship and certificate images, photographer credits and VOCA team attribution. Withhold anything uncleared. Review badges, IDs and QR codes at full resolution.
- [ ] Repeat the [isolated checks](../README.md), run `npm audit` with registry access and review any findings. Check mobile Safari, Firefox and real touch devices. Review performance on the intended host.
- [ ] Prefer managed Node 24 with a private application port, per-release builds, protected preview access and atomic rollback. Use the application directory only. Static hosting cannot serve the per-request CSP nonce, image optimizer and contact endpoint.

Run in a new release directory on the target platform after approval. Use the same environment for build and start. The following is for a private preview on a machine with a same-host proxy.

```sh
unset PORTFOLIO_ORIGIN PORTFOLIO_INDEXING CONTACT_ORIGIN CONTACT_FROM CONTACT_TO RESEND_API_KEY ASK_LOHITH_DISABLED
export CONTACT_DISABLED=1 NEXT_TELEMETRY_DISABLED=1
npm ci --include=dev
npm run check
cat .next/BUILD_ID
npm start -- --port 3060
```

Keep .next, public, installed dependencies, package metadata, Next config and its imports together in the release directory. Serve through Next only. Do not expose the directory as a static root. For a container with private ingress and an assigned PORT, replace the last line with `./node_modules/.bin/next start --hostname 0.0.0.0 --port "$PORT"`. Keep the backend port unreachable directly. Check GET /work/voca for 200 internally.

## Private preview

- [ ] Require host authentication before every route, including media, alternate hostnames and direct origin access. Test signed-out denial before inviting approved reviewers. Crawling rules cannot protect files.
- [ ] Leave both portfolio variables blank. Confirm noindex and nofollow on HTML and X-Robots-Tag, crawler disallow and 404 for /sitemap.xml. Keep preview settings independent after launch.
- [ ] Preserve CSP, nonce-bearing HTML and streaming through the proxy. Bypass shared caching for HTML and API responses. Cache fingerprinted static files separately. Enforce HTTPS, trusted forwarding headers, request limits and minimal logs without bodies or secrets. Set short retention.
- [ ] No credentials are required. CONTACT_DISABLED=1 keeps LinkedIn available. For separately approved delivery, clear that switch and set CONTACT_ORIGIN to the exact HTTPS origin without trailing slash, CONTACT_FROM to a verified sender, CONTACT_TO to the approved mailbox and RESEND_API_KEY in server secrets only. Apply rate limits first. Use mocks for tests. Set ASK_LOHITH_DISABLED=1 at build and start to hide the local assistant. See [contact](contact.md) and [privacy](privacy.md).

## Public cutover only after approval

1. Record the previous healthy release ID, routing, DNS values and TTLs, environment version references and access rules. Confirm a restore operator and rehearse rollback privately. For an initial launch prepare maintenance or closed ingress.
2. Confirm the canonical hostname and aliases. Register them on the host. Only with DNS approval, apply the host-issued ownership record and exact A, AAAA, ALIAS or CNAME values as supported. Preserve unrelated records including mail. Verify resolution and TLS for each name behind access control. Redirect HTTP and aliases to canonical HTTPS preserving paths and queries.
3. Build a separate production release using the install and check commands above **without the preview unset line**. Configure PORTFOLIO_ORIGIN as the confirmed bare HTTPS origin without a trailing slash and PORTFOLIO_INDEXING=production at build and runtime. Use Next production mode and leave VERCEL_ENV absent unless actually on Vercel production. Keep contact disabled by default. Record the immutable host release ID and its build ID.
4. Before opening ingress, run `PORT=3060 EXPECT_ORIGIN="$PORTFOLIO_ORIGIN" npm run test:seo` against the isolated production server on that port with the origin exported. Confirm canonical URLs, nine clean sitemap entries, robots and share images. Never publish a preview build as production.
5. After explicit cutover approval, switch traffic to the verified release. Match the host's returned version and URL to the recorded release and approved domain. Run the following read-only checks with the confirmed origin exported.

```sh
for path in / /work/voca '/journey?role=participant' /contribute /robots.txt /sitemap.xml /share/work-voca.png /missing-phase-20; do
  curl -sS -D - -o /dev/null "$PORTFOLIO_ORIGIN$path"
done
```

Expect 200 except the final 404. Verify the response bodies, canonical and crawler policy, different CSP nonces on successive documents, image type, redirects and TLS. Repeat intro skip and replay, filters, profile and source link inspection, setup, contact fallback and 404 recovery manually. Do not submit a form. Log time, operator, version, actual URL, outcomes and rollback decision privately.

## Rollback

For a leak, close access immediately and invalidate affected caches. For failed routes, stale assets, CSP errors or incorrect indexing, stop promotion. Restore the recorded healthy release and matching settings via the host's atomic traffic switch. Restore prior DNS values only if changed and separately authorized. Repeat the checks above and record recovery. Without a known healthy predecessor keep access closed or use the approved maintenance response. A local backup alone cannot restore a live service.
