import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { createRoutesFromElements, matchRoutes, useLocation, useRoutes } from "react-router";
import { analyticsEnabled, capturePageview } from "./browser";

export function TrackedRoutes({ children }: { children: ReactNode }) {
  const routes = useMemo(() => createRoutesFromElements(children), [children]);
  const { pathname } = useLocation();
  const previousPath = useRef<string | null>(null);
  useEffect(() => {
    if (!analyticsEnabled || previousPath.current === pathname) return;
    previousPath.current = pathname;
    const route = matchRoutes(routes, { pathname })?.at(-1)?.route;
    if (route?.index) capturePageview("/");
    else if (route?.path && route.path !== "*") capturePageview(`/${route.path}`);
  }, [pathname, routes]);
  return useRoutes(routes);
}
