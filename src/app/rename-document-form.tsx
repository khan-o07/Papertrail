"use client";

import { useState, useTransition } from "react";
import { renameDocument } from "@/app/actions/documents";
import { MAX_DOCUMENT_TITLE_LENGTH } from "@/lib/validation";

type RenameDocumentFormProps = {
  documentId: string;
  documentTitle: string;
};

export default function RenameDocumentForm({
  documentId,
  documentTitle,
}: RenameDocumentFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function submitRename(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await renameDocument(formData);
      setError(result.error);
    });
  }

  return (
    <div className="rename-control">
      <form action={submitRename} className="rename-form">
        <input
          aria-label={`Rename ${documentTitle}`}
          className="rename-input"
          defaultValue={documentTitle}
          maxLength={MAX_DOCUMENT_TITLE_LENGTH}
          name="title"
        />
        <input name="documentId" type="hidden" value={documentId} />
        <button className="text-button" disabled={isPending} type="submit">
          {isPending ? "Saving…" : "Rename"}
        </button>
      </form>
      {error && (
        <p className="rename-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
