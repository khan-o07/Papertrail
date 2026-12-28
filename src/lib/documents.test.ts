import { PrismaClient } from "@prisma/client";
import { randomUUID } from "node:crypto";
import { expect, it } from "vitest";
import { revision, writeContent } from "./documents";

it.runIf(process.env.PAPERTRAIL_DB_TESTS === "true")(
  "serializes competing revisions and respects a downgraded share",
  async () => {
    const db = new PrismaClient();
    const ownerId = randomUUID();
    const editorId = randomUUID();
    try {
      await db.user.createMany({
        data: [ownerId, editorId].map((id) => ({ id, name: "Fixture", email: id + "@test.invalid" })),
      });
      const initial = await db.document.create({
        data: {
          title: "Revision test",
          ownerId,
          shares: { create: { userId: editorId, role: "EDIT" } },
        },
      });
      const { id } = initial;
      const before = revision(initial.contentHtml);
      const results = await Promise.all([
        writeContent(db, id, ownerId, before, "<p>A</p>"),
        writeContent(db, id, editorId, before, "<p>B</p>"),
      ]);
      expect(results.map((r) => r.status).sort()).toEqual(["conflict", "saved"]);
      const saved = await db.document.findUniqueOrThrow({ where: { id } });
      const retry = await writeContent(db, id, editorId, before, saved.contentHtml);
      expect(retry.status).toBe("saved");
      await db.share.updateMany({ where: { documentId: id }, data: { role: "VIEW" } });
      const denied = await writeContent(db, id, editorId, revision(saved.contentHtml), "<p>C</p>");
      expect(denied.status).toBe("denied");
      expect(await db.document.findUnique({ where: { id } })).toEqual(saved);
    } finally {
      await db.user.deleteMany({ where: { id: { in: [ownerId, editorId] } } });
      await db.$disconnect();
    }
  },
);
