import sanitizeHtml from "sanitize-html";

export const maxHtmlLength = 500_000;
const importedHtmlOptions = {
  allowedTags: [
    "a",
    "b",
    "blockquote",
    "br",
    "code",
    "del",
    "em",
    "h1",
    "h2",
    "h3", "h4", "h5", "h6",
    "hr",
    "i",
    "li",
    "ol",
    "p",
    "pre",
    "s",
    "strike",
    "strong",
    "u",
    "ul",
  ],
  allowedAttributes: {
    a: ["href", "title"],
    ol: ["start"],
    code: ["class"],
  },
  allowedSchemes: ["http", "https", "mailto"],
  allowProtocolRelative: false,
};

export function cleanContent(html: string) {
  const cleaned = sanitizeHtml(html, importedHtmlOptions) || "<p></p>";
  return cleaned.length <= maxHtmlLength ? cleaned : null;
}
