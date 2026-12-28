import { revision } from "@/lib/documents";
import Link from "next/link";
import { forbidden, notFound, redirect } from "next/navigation";
import { canEditAccess, getDocumentAccess } from "@/lib/access";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import DocumentEditor from "./document-editor";

export default async function DocumentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const { id } = await params;
  const document = await prisma.document.findUnique({
    where: { id },
    include: {
      shares: {
        where: { userId: user.id },
        select: { role: true },
      },
    },
  });

  if (!document) {
    notFound();
  }
  const access = getDocumentAccess(
    document.ownerId,
    user.id,
    document.shares[0]?.role ?? null,
  );
  if (access === "NONE") {
    forbidden();
  }

  const canEdit = canEditAccess(access);

  return (
    <main className="editor-page">
      <header className="editor-topbar">
        <div className="editor-topbar-left">
          <Link className="back-link" href="/">
            ← Workspace
          </Link>
          <span aria-hidden="true" className="toolbar-divider" />
          <span className="editor-document-title">{document.title}</span>
        </div>
        <div className="editor-topbar-right">
          <span className="role-pill">{canEdit ? "Can edit" : "View only"}</span>
          <span className="account-avatar" aria-hidden="true">
            {user.name.slice(0, 1).toUpperCase()}
          </span>
        </div>
      </header>
      <section className="editor-workspace">
        <DocumentEditor
          key={document.id}
          initialRevision={revision(document.contentHtml)}
          canEdit={canEdit}
          contentHtml={document.contentHtml}
          documentId={document.id}
        />
      </section>
    </main>
  );
}
