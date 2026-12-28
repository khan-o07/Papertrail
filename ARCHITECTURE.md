# Architecture and tradeoffs

## What was prioritised

- **A runnable, persistent MVP:** Next.js App Router pages use server-side Prisma queries against PostgreSQL. Documents and shares survive refreshes; the editor autosaves HTML through a server action.
- **Authorization at the data boundary:** A pure access helper resolves owner, EDIT, VIEW, or no access. The document route, editor, and mutation actions use that decision rather than relying on hidden UI controls. Unshared signed-in users receive a 403.
- **Input validation with useful feedback:** Titles are bounded to 120 characters, share emails are normalized and checked, roles are restricted to `VIEW`/`EDIT`, and uploads enforce type and size limits. Form validation errors are returned to the UI.
- **A low-friction demo login:** Alice and Bob can be selected without credentials, which makes the sharing path easy to demonstrate. The cookie is HTTP-only, but the account picker is intentionally not an authentication system.
- **Useful imports without executing imported markup:** `.txt` is escaped, Markdown uses `marked`, DOCX uses `mammoth`, and converted HTML is sanitized before storage.
- **Focused automated tests:** Vitest covers the access matrix and key input-validation boundaries without requiring a live database.

## What was cut and why

- **Production authentication and account management:** Passwords, registration, password reset, and signed/rotating sessions were outside the demo-login requirement. The selected-user cookie must not be used as production authentication.
- **Email delivery and invitations:** Sharing grants a role to an account that already exists. There is no email service or invitation lifecycle to configure.
- **Real-time co-editing and conflict resolution:** The editor is collaborative through shared permissions, not simultaneous live cursors or operational-transform/CRDT synchronization. A stale save reports a conflict and leaves manual reconciliation to the editor.
- **Version history, comments, folders, and advanced editor features:** These add product surface without being necessary for create, import, edit, share, and reopen.
- **Full-fidelity DOCX conversion:** Mammoth converts common document structure to HTML; complex layouts, embedded media, and every Word-specific feature are not guaranteed to round-trip.
- **Local migration workflow:** Local setup uses the same migration history as CI. Production deploys use the checked-in initial migration through `prisma migrate deploy`; future schema changes should add reviewed migration files.

## Main request flow

1. Server pages read the HTTP-only demo cookie and query the current user/document with Prisma.
2. Server actions validate form data, re-check the current user and ownership/share role, and then mutate the database.
3. The editor enables writing only for owners and EDIT shares; the save action independently enforces the same rule.
4. Uploads are size/type checked before conversion, sanitized, and stored as `Document.contentHtml`.

## Save consistency

```mermaid
sequenceDiagram
    participant E as Editor
    participant A as Server action
    participant P as PostgreSQL
    E->>A: HTML and last confirmed revision
    A->>A: Resolve demo user and sanitize HTML
    A->>P: Read editable content
    alt No write permission
        A-->>E: Access denied
    else Same content already persisted
        A-->>E: Confirm current revision
    else Stale revision
        A-->>E: Keep local draft and show conflict
    else Matching revision
        A->>P: Update where content and permission still match
        P-->>A: Number of rows changed
        A-->>E: New revision or conflict
    end
```

Revision tokens are SHA-256 digests of stored HTML. Renaming a document does not invalidate the editor. An identical retry succeeds even if the original acknowledgement was lost. A conditional update prevents two writers from replacing the same earlier contents. Comparing the previous HTML costs an extra read and a bounded text comparison. A numeric version column would reduce that work for large documents. No content revision grants access.

```mermaid
erDiagram
    USER ||--o{ DOCUMENT : owns
    USER ||--o{ SHARE : receives
    DOCUMENT ||--o{ SHARE : grants
    SHARE {
        string documentId FK
        string userId FK
        enum role
    }
```

The unique document and user pair permits one active role per recipient. Deleting a document cascades to its shares. Owner-only sharing and deletion remain server-side decisions.
