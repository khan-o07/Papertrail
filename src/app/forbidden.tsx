import Link from "next/link";

export default function Forbidden() {
  return (
    <main className="login-wrap">
      <section className="login-card">
        <p className="eyebrow">403 · ACCESS DENIED</p>
        <h1>You do not have access</h1>
        <p className="login-description">
          This document is private or has not been shared with your account.
        </p>
        <Link className="primary-button" href="/">
          Return to workspace
        </Link>
      </section>
    </main>
  );
}
