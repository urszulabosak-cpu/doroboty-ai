# Employer candidate groups and task builder

## Intent and scope

Extend the existing employer Candidates route (`/#/app/kandydaci`) into a complete local prototype flow. Employers see their applications grouped by offer, compare synthetic candidate evidence against that offer, create one shared task through an automated but editable wizard, choose recipients from the same offer, and reach a simulated sent state. First scenario: BrightLabs — AI Product Manager. Add synthetic applications because the baseline state has only one.

This is a user-facing prototype, not a production assessment or delivery system. Task generation uses a local deterministic proposal based on the offer and employer inputs; it makes no provider request. Sending does not contact anyone. Do not rank candidates by Match Score or claim that a task verifies skill or predicts hiring outcomes.

## Design and integration

- Preserve the frontend-only app, employer/company ownership checks, hash route and existing candidate detail / stage actions.
- Reuse the current page title, shared Base UI controls, workspace tokens and Poster People typography/surfaces. This new work surface is a host composition; do not import the standalone kit renderers or alter the immutable `docs/design-system/agent-kit`.
- Show skill signals with source evidence and uncertainty; keep them separate from the existing example Match Score.
- All selected applicants to one offer receive exactly the same task content and the same rubric visibility.
- Keep the send confirmation and generated task clearly in the simulated local scenario.

## Acceptance criteria

### Scope, criteria and preview update

- The employer can accept a complete offer-specific draft immediately. Change the example, response and time with grouped native radios and optionally refine the content. Use a single live draft and keep setup and preview consistent.
- Present criteria as compact rows with direct weight editing, inline name and evidence editing, and local add/remove actions. Show the total, actionable weight errors and equal distribution together. Explain the common 1–4 scale and calculation on demand.
- Show a single candidate text with inline edit, cancel and save. Preserve saved changes across navigation. Keep the rubric and visibility choice together and show what will be shared. Separate navigation from editing actions.
- Use Poster People C01, C02, C05, C19 and C22 roles for the employer workspace. Preserve keyboard focus, readable wrapping at 320px, existing shared controls, local simulation, hash routes, company scope and theme. The radio groups, rubric and inline editing are local extensions.

### Comparison update

- On the employer Candidates route, show a recommendation derived from available, offer-scoped example evidence. Explain the count and the proposed task. A missing example describes submitted material only. Do not rank applicants or count unannotated records as gaps.
- Present concise observations in equal skill columns with sticky headers and subtle row separators. Single-choice column headers select the task focus and visibly highlight that column. Keep the equivalent choice and highlighting in the small-screen layout.
- Provide profile access and expandable analysis with strengths, sources and interview questions. Keep original application routes for saved submissions. Synthetic profiles use a read-only local dialog.
- The recommendation shortcut and the selected-topic action both enter task setup with the correct focus, prompt and rubric. Preserve the existing five steps, local simulation and company scope.
- Use the host adaptations of C01 actions, C18 dialogs and C19 updates. The comparison and native radio headers are local extensions of the selection and reading patterns. Support keyboard navigation and reflow without changing the kit or tokens.

### Existing flow

- As the BrightLabs employer persona, open Candidates and see multiple offer groups with applicant counts; each group contains multiple synthetic applications.
- Search and group content stay company-scoped. Candidate records from another employer do not appear.
- Opening an offer shows a side-by-side/scan-friendly summary of all applicants' evidence against the role requirements before task creation.
- A five-step wizard shows the candidate evidence and focus before task setup; lets the employer choose a format, time limit, scenario and expected-output preset; regenerates the proposed text from those choices; accepts optional details; and lets the employer edit the final task and assessment criteria.
- Each assessment criterion has an editable evidence description and percentage weight. Employers can add/remove criteria, redistribute weights evenly, and must give every criterion a positive weight with a total of 100%. The shared 1–4 scale uses consistent descriptions for every candidate.
- The employer can decide whether applicants see the rubric. The preview distinguishes candidate-facing task content from the employer's manual evaluation sheet.
- The employer selects one or more applicants from the offer. Submitting the selection shows a clear simulated confirmation with the task, selected recipients and shared rubric. No external send, real data or automated ranking occurs.
- Existing candidate detail links and recruiting-stage actions still work. Empty and search-no-results states have recovery text.
- New content wraps at 320px, reflows at mobile/tablet widths and supports keyboard navigation with associated labels and status announcements.
- Update FEATURES.md with the implemented behavior and record actual checks without claiming production effectiveness.

## Implementation notes

- The first walkthrough uses BrightLabs' AI Product Manager offer. It shows the seeded case application and four explicitly synthetic demo applicants; AI Operations Specialist has four synthetic demo applicants. The synthetic examples are employer-view-only and do not alter shared state; the seeded case application remains in the baseline state.
- The five steps are: candidate evidence/focus, task format and brief, assessment criteria, final preview, and recipients. Format, time, scenario and expected-output choices update the deterministic proposal; optional employer details are appended, and the complete task remains editable in the final preview.
- The rubric starts with four editable evidence-based criteria, a 1–4 scale and suggested weights totaling 100%. Employers may add up to six criteria, remove criteria, edit evidence and weights, and redistribute weights evenly. Every criterion must have a positive integer weight and all weights must total 100% before proceeding.
- Candidate-facing content and the employer evaluation sheet are reviewed separately. The employer chooses whether criteria and weights are visible to candidates; this choice is shared by every recipient. Sending remains simulated.
- Remove the demo notice from the Candidates list so the search field follows the introduction directly. Keep the simulation message at recipient selection and confirmation. Reviewed EMP-07 in FEATURES.md. The flow is unchanged. Saved applications keep their detail links and stage actions. The synthetic profiles show their submitted CV and answer in a read-only dialog.
- Offer links include the slug in the hash query, for example `/#/app/kandydaci?oferta=ai-operations-specialist`. Only groups with applications for the active company can open. The link restores the comparison, while draft controls remain local to the wizard session.
- The comparison suggests the skill with the largest count of explicit gaps across the relevant example records. A dashboard can be present without a numeric outcome. Unannotated submissions are available through the profile and excluded from the counts. Recommendations use local annotations. No language model or hiring score is involved.
- The radio headers choose a single task area. The recommendation shortcut always opens its own topic. The bottom action opens the manual choice. The measurement topic defaults to a measurement brief with a separate quality criterion. At comparison widths under 880px the headers become a choice group above stacked rows.

## Scope, criteria and preview review

- A single task model supplies both the setup sketch and the candidate preview. The two example offers have three fictional situations each. Other offers use the job summary. The selected skill determines the prompt, default response type and first evidence description.
- The employer can accept the defaults or change the situation, output, duration, delivery format and optional details. Saved preview fields override generated text only for those fields until explicitly restored. Choosing a different skill starts a new draft. Drafts are local to the current wizard session.
- The criteria step shows descriptions and weights in rows, exposes inline editing and explains how to score a response on demand. A new criterion starts empty. Empty names, descriptions and invalid weights block continuation. The total counts valid weights only.
- Compared host typography, outlines, action hierarchy and wrapping with the local Poster People catalog, listing and offer. Reviewed 320, 390, 700, 950, 1280 and 1440 CSS px in installed Chrome, including long context, expanded settings, scale and editors. The tested pages fit their viewports. Scoped axe scans of these steps found no violations. This is not a full accessibility audit.
- Added two journeys in `tests/e2e/employer-task.spec.ts`. Both passed in installed Chrome using a temporary configuration, including a keyboard walkthrough at 320px and a simulated send with a saved edit and hidden rubric. The default Playwright Chromium binary is missing. In the existing suite, 32 of 34 passed in Chrome. Both local PDF checks reported Chrome's built-in PDF viewer resources as external requests.

## Earlier checks performed

- Manually completed the five-step flow as Karolina Wiśniewska (BrightLabs): candidate summary, task format and context, rubric review, candidate preview, two-recipient selection and simulated confirmation.
- Changed one criterion weight so the total reached 105%; the wizard announced the invalid total and disabled continuation. Restored the 100% total before continuing.
- Added a fifth criterion and left its weight at 0%; the wizard explained that every criterion needs a positive weight and disabled continuation. “Rozdziel wagi równo” assigned 20% to each criterion and restored continuation.
- At the available 355 CSS px embedded viewport, the rubric step had no horizontal page overflow (`scrollWidth` and `clientWidth` were both 341 px).
- Verified the final confirmation contains the selected names, common task, criterion weights, 1–4 scale and rubric-visibility choice. No external send occurred.
- An earlier `./scripts/verify` run passed formatting, design-system integrity, six kit checks, lint, typecheck, 27 unit tests, participant packet verification and production build. Its 34 E2E journeys could not launch because Playwright Chromium was unavailable. No browser binary or system dependency was installed.

## UI and accessibility audit

### Findings and fixes

| Finding                                                                                             | Status | Fix or evidence                                                                                                                                               |
| --------------------------------------------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Clearing a no-results search removed the focused button and sent focus to the document.             | Closed | The clear action now returns focus to the labeled search input.                                                                                               |
| The selected-recipient count changed visually but was not exposed as a status update.               | Closed | The count now uses `role="status"` and `aria-atomic="true"`; single/multiple counts use grammatical Polish.                                                   |
| The custom recipient checkbox was 22 × 22 px.                                                       | Closed | Increased its rendered target to 24 × 24 px, meeting WCAG 2.2 SC 2.5.8's minimum dimension.                                                                   |
| Candidate headings used synthetic bold on the bundled serif face.                                   | Closed | Restored the design system's regular 400 heading weight.                                                                                                      |
| Sources and follow-up suggestions still looked like statuses after removing the pills.              | Closed | Show the observation or specific missing detail in each cell. The expanded analysis includes source references and interview questions.                       |
| Format choices did not visibly guide the task brief, and required textareas made setup feel manual. | Closed | Format/time and scenario/output presets now regenerate the draft immediately. Employers can add optional details, then edit the complete task in the preview. |
| Select controls and dropdown menu items had uneven vertical padding.                                | Closed | Standardized padding for native selects, shared select triggers/items, and the marketplace location select without changing shared design tokens.             |
| Criteria and preview screens repeated information and were difficult to scan.                       | Closed | The criteria list supports inline editing and weight feedback. A single candidate preview switches to editing in place, next to the shared rubric.            |

### Manual coverage

- Inspected the offer list at 1280, 390 and 320 CSS px; reviewed the candidate summary at desktop and mobile widths and the task editor/recipient list at 320 px. Long evidence wraps within cards; horizontal overflow was not measured programmatically.
- For an earlier pass through the expanded flow, the available embedded browser viewport returned 355 CSS px (`clientWidth` 341); the summary used mobile cards and `document.scrollWidth` equaled `clientWidth` (341 px).
- The revised comparison displayed the operations table at 1309 CSS px and cards at 345 CSS px. The product manager comparison fit at 320 CSS px. Page scroll width and client width matched in those views. Expanded a row, opened the example profile and used Escape to return focus to its trigger.
- Selected Automatyzacja and entered setup. Returned to the comparison with the choice preserved, then used the recommendation shortcut. It selected Pomiar efektu and the matching output preset. The next step included Pomiar efektu and Kontrola jakości with a total of 100% across the four criteria.
- In an earlier browser review, selecting the pilot scenario and “Analiza procesu” changed the proposed scenario and output immediately. On a narrow viewport, the five-step labels stayed on one line and the candidate preview/rubric stacked into separate compact cards without repeating the rubric.
- The criteria step was visually reviewed on a narrow viewport: shared 1–4 scale, tooltip triggers, labeled criterion fields and weight total were present. The dropdown padding was visually reviewed in the setup step.
- Token contrast calculations: muted text `#5e5a5c` on white is 6.79:1 and on canvas `#f4f4f0` is 6.16:1; main text/focus `#181818` exceeds 16:1 on both backgrounds.
- Keyboard review: headings receive focus when the wizard step changes; Tab reaches the focus selector, editor, action buttons and recipients; Space toggles a recipient checkbox. The changing count is coded as a polite status message (`role="status"`); the accessibility tree exposes the updated value.
- Checked no-results search recovery before and after the fix. After activating “Wyczyść wyszukiwanie”, focus returns to the labeled search input.

### Automated accessibility check

In the earlier review, axe could not be run: the repo's Playwright Chromium executable is not provisioned. Per repository instructions, no browser binary or system dependency was installed. No screen reader or other assistive technology was used. This is a focused manual/source review and does not establish full WCAG 2.2 AA conformance. The checked criteria were WCAG 2.2 SC 2.5.8 (target size) and 4.1.3 (status messages), with keyboard/focus behavior reviewed against 2.4.3/2.4.11. See [WCAG 2.2](https://www.w3.org/TR/WCAG22/).

## UI composition review

- The earlier two-column candidate cards repeated each skill label, making it harder to compare the same criterion across people. Wide screens now use a semantic candidate-by-skill table; smaller screens keep stacked evidence cards and avoid horizontal page scrolling.
- The wizard follows a decision path: review applicant evidence, set task format and brief, define an evidence-based rubric, preview both the task and evaluation sheet, then choose recipients. Suggested content stays editable and the candidate sees either the same task only or the same task plus shared rubric, based on the employer's toggle.
- This uses established workplace comparison guidance: adjacent table cells reduce the need to hold values in working memory, and complex-screen hierarchy can improve by removing competing visual repetition. References: [NN/g Data Tables](https://www.nngroup.com/articles/data-tables/) and [NN/g Complex Application Design](https://www.nngroup.com/articles/complex-application-design/).
- Poster People colors, type, radii, surface treatment and shared controls were preserved. `tokens.css` and the immutable design-system kit were not changed. `FEATURES.md` entry EMP-07 was updated because the wizard behavior changed.
