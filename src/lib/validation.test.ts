import { describe, expect, it } from "vitest";
import {
  isShareRole,
  MAX_DOCUMENT_TITLE_LENGTH,
  normalizeEmail,
  parseDocumentTitle,
} from "./validation";

describe("document title validation", () => {
  it("accepts titles up to the configured length", () => {
    const title = "a".repeat(MAX_DOCUMENT_TITLE_LENGTH);

    expect(parseDocumentTitle(title)).toEqual({ title, error: null });
  });

  it("returns a clear error for titles that are too long", () => {
    const result = parseDocumentTitle("a".repeat(MAX_DOCUMENT_TITLE_LENGTH + 1));

    expect(result.title).toBeNull();
    expect(result.error).toContain(
      `${MAX_DOCUMENT_TITLE_LENGTH} characters or fewer`,
    );
  });

  it("requires a non-empty title when renaming", () => {
    expect(parseDocumentTitle("   ", true)).toEqual({
      title: null,
      error: "Enter a document title.",
    });
  });
});

describe("share input validation", () => {
  it("normalizes valid emails and rejects malformed values", () => {
    expect(normalizeEmail("  BOB@Test.COM ")).toBe("bob@test.com");
    expect(normalizeEmail("not-an-email")).toBeNull();
    expect(normalizeEmail(new File(["x"], "email.txt"))).toBeNull();
  });

  it("accepts only the supported share roles", () => {
    expect(isShareRole("VIEW")).toBe(true);
    expect(isShareRole("EDIT")).toBe(true);
    expect(isShareRole("OWNER")).toBe(false);
    expect(isShareRole(null)).toBe(false);
  });
});
