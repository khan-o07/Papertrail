"use client";

import { useRef, useState, useTransition } from "react";
import { shareDocument } from "@/app/actions/documents";

type ShareDialogProps = {
  documentId: string;
  documentTitle: string;
};

export default function ShareDialog({
  documentId,
  documentTitle,
}: ShareDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  function submitShare(formData: FormData) {
    setError(null);
    setSuccess(false);
    startTransition(async () => {
      const result = await shareDocument(formData);
      setError(result.error);
      setSuccess(result.success);
    });
  }

  function openDialog() {
    setError(null);
    setSuccess(false);
    dialog.current?.showModal();
  }

  return (
    <>
      <button
        className="text-button"
        onClick={openDialog}
        type="button"
        aria-label={`Share ${documentTitle}`}
      >
        Share
      </button>
      <dialog className="share-dialog" ref={dialog}>
        <form action={submitShare} className="share-form">
          <div className="share-dialog-heading">
            <div>
              <p className="eyebrow">DOCUMENT ACCESS</p>
              <h2>Share document</h2>
              <p className="share-document-name">{documentTitle}</p>
            </div>
            <button
              aria-label="Close share dialog"
              className="dialog-close"
              onClick={() => dialog.current?.close()}
              type="button"
            >
              ×
            </button>
          </div>
          <input name="documentId" type="hidden" value={documentId} />
          <label htmlFor={`share-email-${documentId}`}>Email address</label>
          <input
            autoComplete="email"
            className="share-input"
            id={`share-email-${documentId}`}
            name="email"
            placeholder="bob@test.com"
            required
            type="email"
          />
          <label htmlFor={`share-role-${documentId}`}>Permission</label>
          <select
            className="share-input"
            defaultValue="VIEW"
            id={`share-role-${documentId}`}
            name="role"
          >
            <option value="VIEW">View — can read, cannot edit</option>
            <option value="EDIT">Edit — can read and make changes</option>
          </select>
          {error && (
            <p className="share-error" role="alert">
              {error}
            </p>
          )}
          {success && (
            <p className="share-success" role="status">
              Document access updated.
            </p>
          )}
          <div className="dialog-actions">
            <button
              className="primary-button"
              disabled={isPending}
              type="submit"
            >
              {isPending ? "Sharing…" : "Share document"}
            </button>
            <button
              className="secondary-button"
              onClick={() => dialog.current?.close()}
              type="button"
            >
              Close
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
