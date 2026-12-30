# Ask Lohith

The homepage includes a closed disclosure between services and contact. Its nine prepared answers come from the four published project summaries and five journey records. The worker projects from the early brief are outside the published selection. No inference about availability, fees or future commitments is made.

Use /#ask and press Enter or Space to open it. Tab reaches search and the matching question controls. Escape closes the panel, resets the query and returns focus to the summary. With scripts disabled the question disclosures and evidence links remain readable.

The server passes a small list of public strings and destinations to the client. Search matches all meaningful terms locally, ignoring common question words. Terms of three or more characters can match word prefixes. Unknown terms produce a contact link. There is no model, provider configuration, search endpoint, telemetry or history for this feature. Opening an evidence link requires normal site navigation.

To disable the panel set ASK_LOHITH_DISABLED=1 in the server build environment, rebuild and restart. To restore it, unset the variable and rebuild. The static home page reflects the build-time setting. The footer, mail link and inquiry API are independent.

Update src/features/ask/questions.ts alongside published records. Review wording against visible evidence, update tests/ask.test.mjs and run npm run check. With the enabled production preview on port 3060 run node tests/ask.mjs and npm run test:routes. Repeat the routes, contact and browser suites on a disabled build.
