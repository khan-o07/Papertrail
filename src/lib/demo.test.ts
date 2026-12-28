import { afterEach, expect, it, vi } from "vitest";
import { demoEnabled } from "./demo";

afterEach(() => { vi.unstubAllEnvs(); });

it("requires explicit opt-in outside development", () => {
  vi.stubEnv("NODE_ENV", "production");
  for (const flag of [undefined, "", "false", "yes"]) {
    vi.stubEnv("PAPERTRAIL_DEMO", flag);
    expect(demoEnabled()).toBe(false);
  }
  vi.stubEnv("PAPERTRAIL_DEMO", "true");
  expect(demoEnabled()).toBe(true);
});

it("allows disabling the local account picker", () => {
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("PAPERTRAIL_DEMO", undefined);
  expect(demoEnabled()).toBe(true);
  vi.stubEnv("PAPERTRAIL_DEMO", "false");
  expect(demoEnabled()).toBe(false);
});
