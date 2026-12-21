import Link from "next/link";
import { redirect } from "next/navigation";
import { logout } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CreateDocumentForm from "./create-document-form";
import DeleteDocumentButton from "./delete-document-button";
import RenameDocumentForm from "./rename-document-form";
import ShareDialog from "./share-dialog";
import UploadDocumentForm from "./upload-document-form";

export default async function Home() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const [myDocuments, sharedDocuments] = await Promise.all([
    prisma.document.findMany({
      where: { ownerId: user.id },
      orderBy: { updatedAt: "desc" },
      select: { id: true, title: true, updatedAt: true },
    }),
    prisma.share.findMany({
      where: { userId: user.id },
      orderBy: { document: { updatedAt: "desc" } },
      select: {
        role: true,
        document: {
          select: {
            id: true,
            title: true,
            updatedAt: true,
            owner: { select: { name: true, email: true } },
          },
        },
      },
    }),
  ]);

  return (
    <main className="app-shell">
      <header className="topbar">
        <Link className="brand" href="/">
          <span className="brand-mark" aria-hidden="true">
            P
          </span>
          <span>Papertrail</span>
        </Link>
        <div className="account">
          <span className="account-avatar" aria-hidden="true">
            {user.name.slice(0, 1).toUpperCase()}
          </span>
          <span className="account-email">{user.email}</span>
          <form action={logout}>
            <button className="text-button" type="submit">
              Sign out
            </button>
          </form>
        </div>
      </header>

      <section className="dashboard">
        <div className="dashboard-heading">
          <div>
            <p className="eyebrow">YOUR WORKSPACE</p>
            <h1>Good to see you, {user.name.split(" ")[0]}</h1>
            <p className="muted">
              Your ideas, all in one place. Pick up where you left off.
            </p>
          </div>
          <div className="dashboard-tools">
            <CreateDocumentForm />
            <UploadDocumentForm />
          </div>
        </div>

        <section className="document-section" aria-labelledby="my-documents">
          <div className="section-heading">
            <div>
              <h2 id="my-documents">My documents</h2>
              <span className="count">{myDocuments.length}</span>
            </div>
          </div>
          {myDocuments.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon" aria-hidden="true">
                ✎
              </span>
              <h3>A blank page is a great start</h3>
              <p>Create a document to capture your next idea.</p>
            </div>
          ) : (
            <ul className="document-list">
              {myDocuments.map((document) => (
                <li className="document-row" key={document.id}>
                  <Link
                    className="document-link"
                    href={`/documents/${document.id}`}
                  >
                    <span className="document-icon" aria-hidden="true">
                      ▤
                    </span>
                    <span className="document-info">
                      <span className="document-title">{document.title}</span>
                      <span className="document-meta">
                        Edited {document.updatedAt.toLocaleDateString()}
                      </span>
                    </span>
                  </Link>
                  <RenameDocumentForm
                    documentId={document.id}
                    documentTitle={document.title}
                  />
                  <div className="document-actions">
                    <span className="role-pill owner-pill">Owner</span>
                    <ShareDialog
                      documentId={document.id}
                      documentTitle={document.title}
                    />
                    <DeleteDocumentButton
                      documentId={document.id}
                      documentTitle={document.title}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section
          className="document-section shared-section"
          aria-labelledby="shared-documents"
        >
          <div className="section-heading">
            <div>
              <h2 id="shared-documents">Shared with me</h2>
              <span className="count">{sharedDocuments.length}</span>
            </div>
          </div>
          {sharedDocuments.length === 0 ? (
            <div className="empty-state compact-empty">
              <p>Documents shared with you will show up here.</p>
            </div>
          ) : (
            <ul className="document-list">
              {sharedDocuments.map(({ document, role }) => (
                <li className="document-row" key={document.id}>
                  <Link
                    className="document-link"
                    href={`/documents/${document.id}`}
                  >
                    <span className="document-icon shared-icon" aria-hidden="true">
                      ▤
                    </span>
                    <span className="document-info">
                      <span className="document-title">{document.title}</span>
                      <span className="document-meta">
                        {document.owner.name} · {document.owner.email}
                      </span>
                    </span>
                  </Link>
                  <span className="role-pill">
                    Shared ({role === "EDIT" ? "Edit" : "View"})
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </section>
    </main>
  );
}
