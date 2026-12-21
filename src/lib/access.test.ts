import { describe, expect, it } from "vitest";
import { canEditAccess, getDocumentAccess } from "./access";

describe("document access", () => {
  it("grants the owner full access regardless of share role", () => {
    const access = getDocumentAccess("alice", "alice", "VIEW");

    expect(access).toBe("OWNER");
    expect(canEditAccess(access)).toBe(true);
  });

  it("grants EDIT collaborators edit access", () => {
    const access = getDocumentAccess("alice", "bob", "EDIT");

    expect(access).toBe("EDIT");
    expect(canEditAccess(access)).toBe(true);
  });

  it("lets VIEW collaborators read without editing", () => {
    const access = getDocumentAccess("alice", "bob", "VIEW");

    expect(access).toBe("VIEW");
    expect(canEditAccess(access)).toBe(false);
  });

  it("denies users without a share", () => {
    const access = getDocumentAccess("alice", "mallory", null);

    expect(access).toBe("NONE");
    expect(canEditAccess(access)).toBe(false);
  });
});
