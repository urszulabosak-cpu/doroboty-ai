type DemoIssue = "DR-RENDER" | "DR-RECOVER" | "DR-STORAGE" | "DR-CONFLICT";

export function reportDemoIssue(code: DemoIssue) {
  console.error(`[DoRoboty.ai] ${code}`);
}
