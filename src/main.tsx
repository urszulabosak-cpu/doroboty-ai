import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./features/prototype/app";
import { DemoRecovery } from "./features/prototype/demo-recovery";
import { reportDemoIssue } from "./features/prototype/diagnostics";
import "./app/globals.css";
createRoot(document.getElementById("root")!, {
  onCaughtError: () => reportDemoIssue("DR-RENDER"),
  onUncaughtError: () => reportDemoIssue("DR-RENDER"),
  onRecoverableError: () => reportDemoIssue("DR-RECOVER"),
}).render(
  <StrictMode>
    <DemoRecovery>
      <App />
    </DemoRecovery>
  </StrictMode>,
);
