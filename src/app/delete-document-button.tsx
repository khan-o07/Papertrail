"use client";

import { deleteDocument } from "@/app/actions/documents";

type DeleteDocumentButtonProps = {
  documentId: string;
  documentTitle: string;
};

export default function DeleteDocumentButton({
  documentId,
  documentTitle,
}: DeleteDocumentButtonProps) {
  return (
    <form action={deleteDocument}>
      <input name="documentId" type="hidden" value={documentId} />
      <button
        className="text-button delete-button"
        onClick={(event) => {
          if (!window.confirm(`Delete "${documentTitle}" permanently?`)) {
            event.preventDefault();
          }
        }}
        type="submit"
      >
        Delete
      </button>
    </form>
  );
}
