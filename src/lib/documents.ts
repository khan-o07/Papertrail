import { createHash } from "node:crypto";
import type { Prisma, PrismaClient } from "@prisma/client";

export function editableBy(id: string, userId: string): Prisma.DocumentWhereInput {
  return {
    id,
    OR: [{ ownerId: userId }, { shares: { some: { userId, role: "EDIT" } } }],
  };
}

// A title change should not invalidate an editor's content revision.
export function revision(html: string) {
  return createHash("sha256").update(html).digest("hex");
}

export async function writeContent(
  db: PrismaClient,
  id: string,
  userId: string,
  expected: string,
  contentHtml: string,
) {
  const scope = editableBy(id, userId);
  const current = await db.document.findFirst({
    where: scope,
    select: { contentHtml: true },
  });
  if (!current) return { status: "denied" } as const;
  if (current.contentHtml === contentHtml) {
    return { status: "saved", revision: revision(contentHtml) } as const;
  }
  if (revision(current.contentHtml) !== expected) return { status: "conflict" } as const;

  // Check access and the old content again in the same statement as the write.
  const result = await db.document.updateMany({
    where: { ...scope, contentHtml: current.contentHtml },
    data: { contentHtml },
  });
  if (!result.count) return { status: "conflict" } as const;
  return { status: "saved", revision: revision(contentHtml) } as const;
}
