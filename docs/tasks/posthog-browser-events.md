# PostHog browser events

Add PostHog to the deployed teaching app so the owner can see which screens people visit.

## Acceptance criteria

- A configured production build captures the first screen and subsequent hash-route navigations.
- Events use route templates. Form values, search parameters, candidate IDs, CVs and replay data stay out of analytics.
- The default participant setup works offline after installation and needs no analytics credentials.
- Document Netlify build settings and how to find the first event in the selected PostHog project.
- Run the repository verification gate and review the outgoing event contract separately.

## Category click acceptance criteria

- Enable SDK Autocapture only for clicks on the four public job-list category buttons. Keep route pageviews and session replay settings intact.
- A click on Build or its nested label sends one `$autocapture` event with the fixed category and the public listing route. Discard DOM text, attributes, search terms and URL parameters before transport.
- Inspect the actual browser payload and verify that searches, forms and candidate/CV interactions do not produce click events. Publish the change for review on GitHub.

## Earlier pageview checks on the Netlify source revision

- Node 24, `PLAYWRIGHT_CHROME=1 ./scripts/verify`: formatting, design kit, lint, types, 27 unit tests, baseline packet, static build and all 38 browser journeys passed. The gate passed both before supplying the project settings and with the EU project settings in the production build. The configured build excludes loopback traffic.
- A separate Chrome check served the built files at a simulated deployment origin. It intercepted every outbound request and inspected the SDK payloads for first entry, a filter change, a detail route, Back navigation, a public page and a reload. Only the regional ingestion endpoint received requests. The check observed masked route parameters, no query values, no extra pageview for the filter, a fresh anonymous ID after reload and the configured privacy notice.
- Source review traced the route property to React Router's matched pattern and the payload to the SDK's final send hook. The check used a simulated ordinary browser because the SDK normally filters WebDriver. It did not send test events to the cloud.

## Category event review

The Playwright test builds with a fixture project token and inspects the actual SDK request before it reaches the network. The observed Build click had the following fields:

- Event `$autocapture`, category `build`, event type `click`, route and pathname `/oferty`, and one element with tag `button` and the fixed label `Build`.
- Public project token, anonymous in-memory visitor/session IDs, event UUID, timestamp, SDK identifier, host, clean current URL and the person-profile and geolocation settings.
- Editing and submitting a search, saving a candidate profile, downloading a CV and using candidate search added no clicks. Changing a category did not duplicate the listing pageview. The test attaches the decoded Build event to the Playwright report.

The first GitHub proposal omitted the employer workflow already deployed from `9af36d6`. The production release uses that revision as its base and preserves its candidate comparison and shared task builder.

## Production release criteria

- Base the deploy on the live employer workflow revision `9af36d6`. Verify the candidate comparison and shared task journey before publishing.
- Read the public project's Autocapture switch. Send only approved category clicks when the switch permits them. Preserve an early click exactly once even if the SDK or switch is still loading. Keep pageviews available when the switch is off or unavailable.
- Set the production build variables on the linked Netlify site, deploy the verified static assets, and compare the public URL against those assets. Check the live candidate panel and analytics integration.

## Release verification

- The full repository gate passed on Node 24, including 27 unit tests and 41 browser journeys. Additional tests cover a click during SDK startup, a disabled project switch, and an unavailable switch.
- Netlify stores both Vite settings in the production context. All 36 application files in the staged deploy matched the verified package. On the canonical site, the HTML loads the verified entry and the 35 asset digests match.
- Production deploy `6b337f39adeb2dd9771e1659` serves the verified package at `doroboty-ai-ula.netlify.app`. A browser opened the AI Product Manager comparison as the employer and followed the recommendation into the task builder.
