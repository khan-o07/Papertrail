export type ShareRole = "VIEW" | "EDIT";
export type DocumentAccess = "OWNER" | "EDIT" | "VIEW" | "NONE";

export function getDocumentAccess(
  ownerId: string,
  userId: string,
  shareRole: ShareRole | null,
): DocumentAccess {
  if (ownerId === userId) {
    return "OWNER";
  }
  return shareRole ?? "NONE";
}

export function canEditAccess(access: DocumentAccess) {
  return access === "OWNER" || access === "EDIT";
}
