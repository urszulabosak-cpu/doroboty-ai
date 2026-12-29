import { expect, test, type Page } from "@playwright/test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { gunzipSync } from "node:zlib";
import { build } from "vite";

const origin = "https://jobs.example.test";
const ingest = "https://eu.i.posthog.com";
const token = "phc_PublicTestFixture";
type WireEvent = { event: string; timestamp: string; properties: Record<string, unknown> };
let buildDir: string;

test.beforeAll(async () => {
  buildDir = await mkdtemp(path.join(tmpdir(), "doroboty-analytics-"));
  await build({
    logLevel: "error",
    define: {
      "import.meta.env.VITE_POSTHOG_PROJECT_TOKEN": JSON.stringify(token),
      "import.meta.env.VITE_POSTHOG_HOST": JSON.stringify(ingest),
    },
    build: { outDir: buildDir },
  });
});
test.afterAll(async () => {
  if (buildDir) await rm(buildDir, { recursive: true, force: true });
});

async function interceptAnalytics(
  page: Page,
  projectResponse: { optOut?: boolean; status?: number },
  sdkGate?: Promise<void>,
) {
  const events: WireEvent[] = [];
  const otherRequests: string[] = [];
  // The SDK ignores automated visitors. Simulate a regular visitor on this intercepted origin.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "webdriver", { get: () => false });
    Object.defineProperty(navigator, "userAgent", {
      value: navigator.userAgent.replace("HeadlessChrome", "Chrome"),
    });
  });
  await page.route("**/*", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.href === `https://eu-assets.i.posthog.com/array/${token}/config`) {
      expect(request.method()).toBe("GET");
      expect(request.headers().referer).toBeUndefined();
      return route.fulfill({
        status: projectResponse.status ?? 200,
        json: { autocapture_opt_out: projectResponse.optOut },
        headers: { "Access-Control-Allow-Origin": origin },
      });
    }
    if (url.origin === origin) {
      if (url.pathname.includes("module.no-external")) await sdkGate;
      return route.fulfill({
        path: path.join(buildDir, url.pathname === "/" ? "index.html" : url.pathname),
      });
    }
    if (url.origin !== ingest || !["/e/", "/i/v0/e/"].includes(url.pathname)) {
      otherRequests.push(url.origin + url.pathname);
      return route.abort();
    }
    if (request.method() === "POST") {
      const body = request.postDataBuffer()!;
      const text =
        body[0] === 0x1f && body[1] === 0x8b ? gunzipSync(body).toString() : body.toString();
      const payload = JSON.parse(text);
      expect(text).not.toMatch(/PRIVATE|Kowalska|Wiśniewska|\.pdf|Twórz AI/);
      events.push(...(Array.isArray(payload) ? payload : (payload.batch ?? [payload])));
    }
    return route.fulfill({
      json: { status: 1 },
      headers: { "Access-Control-Allow-Origin": origin },
    });
  });
  const clicks = () => events.filter((event) => event.event === "$autocapture");
  const pageviews = () => events.filter((event) => event.event === "$pageview");
  return { events, clicks, pageviews, otherRequests };
}

test("only public category clicks leave the browser, including a click before SDK startup", async ({
  page,
}) => {
  test.setTimeout(60_000);
  let releaseSDK!: () => void;
  const sdkGate = new Promise<void>((resolve) => {
    releaseSDK = resolve;
  });
  const { events, clicks, pageviews, otherRequests } = await interceptAnalytics(
    page,
    { optOut: false },
    sdkGate,
  );
  const go = (hash: string) =>
    page.evaluate((next) => {
      location.hash = next;
    }, hash);
  await page.goto(origin + "/?campaign=PRIVATEQUERY#/oferty", { waitUntil: "domcontentloaded" });
  await page.getByLabel("Szukaj ofert").fill("PRIVATESEARCH");
  await page.getByRole("button", { name: "Szukaj", exact: true }).click();
  await page
    .getByRole("button", { name: /^Build/ })
    .getByText("Build", { exact: true })
    .click();
  await expect(page.getByRole("button", { name: /^Build/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  releaseSDK();
  await expect.poll(() => clicks().length, { timeout: 12_000 }).toBe(1);
  await expect.poll(() => pageviews().length, { timeout: 12_000 }).toBe(1);
  expect(Date.parse(pageviews()[0].timestamp)).toBeLessThanOrEqual(
    Date.parse(clicks()[0].timestamp),
  );
  await go("/auth/sign-in?next=/app/profil");
  await page.getByRole("button", { name: "Wejdź jako Anna Kowalska" }).click();
  await page.getByLabel("Imię i nazwisko").fill("PRIVATEPERSON");
  await page.getByRole("button", { name: "Zapisz profil" }).click();
  await page.getByRole("link", { name: "Pobierz CV (PDF)" }).click();
  await go("/auth/sign-in");
  await page.getByRole("button", { name: "Wejdź jako Karolina Wiśniewska" }).click();
  await go("/app/kandydaci?test=PRIVATEJOB");
  await page
    .getByLabel(/Szukaj (?:kandydata lub oferty|oferty lub kandydata)/)
    .fill("PRIVATESEARCH");
  await go("/oferty");
  for (const name of [/^Apply/, /^Lead/, /^Wszystkie oferty/]) {
    await page.getByRole("button", { name }).press("Enter");
  }
  await expect.poll(() => clicks().length, { timeout: 12_000 }).toBe(4);
  expect(clicks().map(({ properties }) => properties.category)).toEqual([
    "build",
    "apply",
    "lead",
    "all",
  ]);
  const common = [
    "token",
    "distinct_id",
    "$session_id",
    "$process_person_profile",
    "$geoip_disable",
    "$lib",
    "$host",
    "$current_url",
    "$pathname",
    "route",
  ];
  for (const { event, properties } of events) {
    const keys =
      event === "$pageview" ? common : [...common, "$event_type", "$elements", "category"];
    expect(Object.keys(properties).filter((key) => !keys.includes(key))).toEqual([]);
    expect(["$pageview", "$autocapture"]).toContain(event);
    expect(properties.token).toBe(token);
    expect(properties.$current_url).toBe(origin + "/#" + properties.route);
  }
  expect(clicks()[0].properties).toMatchObject({
    route: "/oferty",
    category: "build",
    $event_type: "click",
    $elements: [{ tag_name: "button", $el_text: "Build" }],
  });
  expect(pageviews().map(({ properties }) => properties.route)).toContain("/app/kandydaci");
  expect(JSON.stringify(events)).not.toMatch(/PRIVATE|Kowalska|Wiśniewska|\.pdf|Twórz AI/);
  expect(otherRequests).toEqual([]);
  await test.info().attach("build-autocapture.json", {
    body: JSON.stringify(clicks()[0], null, 2),
    contentType: "application/json",
  });
});

for (const [label, projectResponse] of [
  ["project opt-out", { optOut: true }],
  ["unavailable project settings", { status: 503 }],
] as const) {
  test(`category clicks stop and pageviews continue with ${label}`, async ({ page }) => {
    let releaseSDK!: () => void;
    const gate = new Promise<void>((resolve) => {
      releaseSDK = resolve;
    });
    const { clicks, pageviews, otherRequests } = await interceptAnalytics(
      page,
      projectResponse,
      gate,
    );
    await page.goto(origin + "/#/oferty", { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: /^Build/ }).click();
    releaseSDK();
    await expect.poll(() => pageviews().length, { timeout: 12_000 }).toBe(1);
    await page.getByRole("button", { name: /^Apply/ }).click();
    await page.evaluate(() => {
      location.hash = "/metodologia";
    });
    await expect.poll(() => pageviews().length, { timeout: 12_000 }).toBe(2);
    expect(clicks()).toHaveLength(0);
    expect(otherRequests).toEqual([]);
  });
}
