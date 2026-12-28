# Course demo release

The demo is a static build for use with synthetic records. Publish the contents of `dist/` on an HTTPS static host. The Vite dev and preview servers are for local work. Share the demo address with the intended course group. Use the reviewed participant package only when sharing source.

## Before publishing

1. Record the source revision, including any local changes. Use Node 24, run `npm ci`, review the current `npm audit` result and run `./scripts/verify`.
2. Save the verified `dist/` directory as an immutable release artifact. Record its source revision and archive checksum. Keep the last known working artifact and record which static deployment serves it.
3. Identify the release operator with access to the host and a contact for participants. Estimate simultaneous course attendance and check the host's limits and cost.
4. Sign in with a prepared persona. Use **Settings → Export data** to keep a copy of a scenario that needs to survive the session. Import the file in a separate browser profile to check it. Exports contain the local scenario. Individual task-builder drafts are temporary.

## Verify the published version before sharing the link

The release operator runs these checks from a fresh browser profile with synthetic data.

- Open the assigned HTTPS address. Confirm it serves the recorded release and loads the page, static assets and a sample CV.
- Choose the BrightLabs employer, open **AI Operations Specialist**, prepare a task and select two recipients. Confirm one shared task, two recipients, criterion weights totaling 100% and the simulated confirmation.
- Edit a sample profile and reload it. Confirm the local save works. Check the browser console for unexpected `[DoRoboty.ai]` diagnostic codes and check the host's own request/error view.
- Hold the link if the page or CV cannot open, the main journey stops, local data is lost, or the simulation initiates a real send. Restore the last tested release if an update introduced the problem.

## Recover from failure

- For startup or display errors, ask for the steps, browser family and any `DR-…` code. Use the fixed error code from the page or browser console. Do not copy form text, exports, full console dumps or CVs into support messages. `DR-RENDER` indicates a React failure, `DR-RECOVER` a recovered React error, `DR-STORAGE` an unavailable browser save and `DR-CONFLICT` a stale tab.
- For a storage conflict, export unsaved work before reloading. Close the other tab first. The refreshed tab reads the last saved scenario and can save again. To inspect an exported scenario, import it in a separate browser profile first.
- For a broken release, restore the previous static directory or select the host's previous tested deployment at the same address. Keep the browser storage key unchanged. Repeat the smoke checklist and notify participants via the agreed course channel. For a first release with no working predecessor, withdraw the link until the checks pass.

After the host is chosen, record the exact destination, release operator, contact and host-specific rollback control. The local browser console gives an operator a diagnostic code when reproducing a problem. Host request logs and a test alert are checked on the actual deployment.
