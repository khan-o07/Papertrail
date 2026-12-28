import { expect, it } from "vitest";
import { cleanContent, maxHtmlLength } from "./content";

it("keeps editor formatting and strips unapproved markup", () => {
  expect(cleanContent('<h4 style="color:red">Title</h4><iframe></iframe><p><strong>Hi</strong></p>'))
    .toBe("<h4>Title</h4><p><strong>Hi</strong></p>");
  expect(cleanContent('<a href="//example.com">text</a>')).toBe("<a>text</a>");
});

it("bounds converted HTML at the editor limit", () => {
  const limit = "a".repeat(maxHtmlLength);
  expect(cleanContent(limit)).toBe(limit);
  expect(cleanContent(limit + "a")).toBeNull();
  expect(cleanContent("")).toBe("<p></p>");
});
