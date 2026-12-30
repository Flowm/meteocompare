import posthogClient from "posthog-js/dist/module.full.no-external";

function startPostHog() {
  const projectKey = import.meta.env.VITE_POSTHOG_KEY;
  if (!projectKey || !window.location.hostname.includes("meteocompare")) {
    return undefined;
  }

  posthogClient.init(projectKey, {
    api_host: import.meta.env.VITE_POSTHOG_API_HOST || "https://eu.i.posthog.com",
    ui_host: import.meta.env.VITE_POSTHOG_UI_HOST || "https://eu.posthog.com",
    cookieless_mode: "always",
    defaults: "2026-01-30",
  });
  posthogClient.register({
    build_date: __BUILD_DATE__,
    build_sha: __BUILD_SHA__,
  });
  return posthogClient;
}

const client = startPostHog();

/** Passes calls on to PostHog, or drops them while analytics is off: the client logs an error when used before `init`. */
export function usePostHog() {
  return {
    capture: (...args: Parameters<typeof posthogClient.capture>) => client?.capture(...args),
    captureException: (...args: Parameters<typeof posthogClient.captureException>) => client?.captureException(...args),
  };
}
