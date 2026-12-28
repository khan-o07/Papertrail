import { demoEmails, demoEnabled } from "@/lib/demo";
import Link from "next/link";
import { redirect } from "next/navigation";
import { login } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function LoginPage() {
  if (!demoEnabled()) {
    return (
      <main className="login-wrap">
        <section className="login-card">
          <h1>Demo sign-in is disabled</h1>
          <p>Ask the workspace administrator for access to a demo environment.</p>
        </section>
      </main>
    );
  }
  const currentUser = await getCurrentUser();
  if (currentUser) {
    redirect("/");
  }

  const users = await prisma.user.findMany({
    where: { email: { in: demoEmails } },
    orderBy: { email: "asc" },
    select: { id: true, name: true, email: true },
  });

  return (
    <main className="login-wrap">
      <section className="login-card">
        <Link className="brand" href="/">
          <span className="brand-mark" aria-hidden="true">
            P
          </span>
          <span>Papertrail</span>
        </Link>
        <p className="eyebrow">COLLABORATIVE DOCUMENTS</p>
        <h1>Welcome back</h1>
        <p className="login-description">
          Choose a demo account to open your workspace.
        </p>
        {users.length > 0 ? (
          <form action={login} className="login-form">
            <label htmlFor="userId">Sign in as</label>
            <select className="login-select" id="userId" name="userId" required>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} ({user.email})
                </option>
              ))}
            </select>
            <button className="primary-button" type="submit">
              Continue
            </button>
          </form>
        ) : (
          <div className="empty-state compact-empty">
            <p>No accounts found. Run the database seed command, then refresh.</p>
          </div>
        )}
        <p className="demo-note">
          Demo sign-in stores the selected user ID in a cookie. It is intended
          for local development, not production authentication.
        </p>
      </section>
    </main>
  );
}
