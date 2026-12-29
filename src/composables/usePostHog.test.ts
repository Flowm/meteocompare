import { afterEach, expect, test, vi } from "vitest";

const client = vi.hoisted(() => ({ init: vi.fn(), register: vi.fn(), capture: vi.fn(), captureException: vi.fn() }));
vi.mock("posthog-js/dist/module.full.no-external", () => ({ default: client }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetModules();
  vi.clearAllMocks();
});

test.each([
  ["https://meteocompare.frcy.org/verify", "test", true],
  ["https://preview-1234abcd-meteocompare.example.workers.dev/", "test", true],
  ["http://localhost:5173/", "test", false],
  ["http://localhost:5173/?ref=meteocompare", "test", false],
  ["https://meteocompare.frcy.org/", "", false],
])("only a meteocompare hostname with a project key reaches PostHog: %s, key '%s'", async (href, key, on) => {
  vi.stubGlobal("window", { location: new URL(href) });
  vi.stubEnv("VITE_POSTHOG_KEY", key);
  const { usePostHog } = await import("./usePostHog");
  const posthog = usePostHog();
  const error = new Error("forecast");
  posthog.capture("event", { a: 1 });
  posthog.captureException(error, { b: 2 });

  expect(client.init).toHaveBeenCalledTimes(on ? 1 : 0);
  expect(client.register).toHaveBeenCalledTimes(on ? 1 : 0);
  expect(client.capture.mock.calls).toEqual(on ? [["event", { a: 1 }]] : []);
  expect(client.captureException.mock.calls).toEqual(on ? [[error, { b: 2 }]] : []);
});
