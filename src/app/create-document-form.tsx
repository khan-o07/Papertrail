"use client";

import { useState, useTransition } from "react";
import { createDocument } from "@/app/actions/documents";
import { MAX_DOCUMENT_TITLE_LENGTH } from "@/lib/validation";

export default function CreateDocumentForm() {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function submitCreate(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await createDocument(formData);
      setError(result.error);
    });
  }

  return (
    <div className="create-document-wrap">
      <form action={submitCreate} className="new-document-form">
        <input
          aria-label="New document title"
          className="title-input"
          name="title"
          placeholder="Untitled document"
          maxLength={MAX_DOCUMENT_TITLE_LENGTH}
        />
        <button className="primary-button" disabled={isPending} type="submit">
          <span aria-hidden="true">+</span>{" "}
          {isPending ? "Creating…" : "New document"}
        </button>
      </form>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
