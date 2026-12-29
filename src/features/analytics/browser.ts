import { listingCategories } from "../jobs/listing-categories";

const token = import.meta.env.VITE_POSTHOG_PROJECT_TOKEN?.trim();
const host = import.meta.env.VITE_POSTHOG_HOST?.trim();

export const analyticsEnabled =
  import.meta.env.PROD &&
  /^phc_[A-Za-z0-9]+$/.test(token ?? "") &&
  (host === "https://eu.i.posthog.com" || host === "https://us.i.posthog.com") &&
  !["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);

async function loadClient() {
  const { default: posthog } = await import("posthog-js/no-external");
  return posthog.init(token, {
    api_host: host,
    persistence: "memory",
    disable_persistence: true,
    person_profiles: "never",
    respect_dnt: true,
    ip: false,
    advanced_disable_flags: true,
    autocapture: {
      dom_event_allowlist: ["click"],
      css_selector_allowlist: [".pp-category-tabs button[data-ph-capture-attribute-category]"],
      capture_value_css_selector_allowlist: [],
    },
    mask_all_text: true,
    mask_all_element_attributes: true,
    rageclick: false,
    capture_dead_clicks: false,
    capture_heatmaps: false,
    capture_pageview: false,
    capture_pageleave: false,
    capture_performance: false,
    capture_exceptions: false,
    disable_session_recording: true,
    disable_surveys: true,
    before_send(event) {
      if (!event) return null;
      const { distinct_id, $session_id } = event.properties;
      let route: string;
      let click;
      if (event.event === "$pageview" && typeof event.properties.route === "string") {
        route = event.properties.route;
      } else if (
        event.event === "$autocapture" &&
        event.properties.$event_type === "click" &&
        /^#\/oferty\/?(?:[?#]|$)/i.test(window.location.hash)
      ) {
        const category = listingCategories.find(
          ([key]) => (key || "all") === event.properties.category,
        );
        if (!category) return null;
        route = "/oferty";
        click = {
          category: category[0] || "all",
          $event_type: "click",
          $elements: [{ tag_name: "button", $el_text: category[1] }],
        };
      } else {
        return null;
      }
      // Rebuild from known fields. The SDK's raw DOM chain, URL and referrer can contain free text.
      return {
        event: event.event,
        uuid: event.uuid,
        timestamp: event.timestamp,
        properties: {
          token,
          distinct_id,
          $session_id,
          $process_person_profile: false,
          $geoip_disable: true,
          $lib: "web",
          $host: window.location.host,
          $current_url: `${window.location.origin}/#${route}`,
          $pathname: route,
          route,
          ...click,
        },
      };
    },
  });
}

let client: ReturnType<typeof loadClient> | undefined;

/** Call only with a route pattern from the router, never a browser URL or record ID. */
export function capturePageview(route: string) {
  if (!analyticsEnabled) return;
  client ??= loadClient();
  void client
    .then((sdk) => sdk?.capture("$pageview", { route }))
    .catch(() => {
      // A blocked analytics chunk must not interrupt navigation. Retry on the next visit.
      client = undefined;
    });
}
