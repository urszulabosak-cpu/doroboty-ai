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

The GitHub proposal is based on the remote main branch. The current Netlify release includes an additional employer workflow commit (`9af36d6`). Reconcile that revision with main before merging into an automatically deployed production branch.
