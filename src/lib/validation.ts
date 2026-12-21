export const MAX_DOCUMENT_TITLE_LENGTH = 120;

export function parseDocumentTitle(value: unknown, required = false) {
  if (typeof value !== "string") {
    return { title: null, error: "Document title must be plain text." };
  }

  const title = value.trim();
  if (required && title.length === 0) {
    return { title: null, error: "Enter a document title." };
  }
  if (title.length > MAX_DOCUMENT_TITLE_LENGTH) {
    return {
      title: null,
      error: `Document titles must be ${MAX_DOCUMENT_TITLE_LENGTH} characters or fewer.`,
    };
  }

  return { title, error: null };
}

export function normalizeEmail(value: unknown) {
  if (typeof value !== "string") {
    return null;
  }

  const email = value.trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

export function isShareRole(value: unknown): value is "VIEW" | "EDIT" {
  return value === "VIEW" || value === "EDIT";
}
