import { canEditAccess, getDocumentAccess } from "@/lib/access";
import { prisma } from "@/lib/prisma";

export async function canEditDocument(documentId: string, userId: string) {
  const document = await prisma.document.findUnique({
    where: { id: documentId },
    select: {
      ownerId: true,
      shares: {
        where: { userId },
        select: { role: true },
      },
    },
  });

  if (!document) {
    return false;
  }

  const access = getDocumentAccess(
    document.ownerId,
    userId,
    document.shares[0]?.role ?? null,
  );
  return canEditAccess(access);
}
