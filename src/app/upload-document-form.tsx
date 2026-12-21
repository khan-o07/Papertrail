"use client";

import { useState, useTransition } from "react";
import { uploadDocument } from "@/app/actions/documents";

const maxUploadBytes = 2 * 1024 * 1024;

export default function UploadDocumentForm() {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function submitUpload(formData: FormData) {
    const file = formData.get("file");
    if (!(file instanceof File)) {
      setError("Choose a file to upload.");
      return;
    }
    if (file.size > maxUploadBytes) {
      setError("The file is larger than the 2 MB upload limit.");
      return;
    }

    setError(null);
    startTransition(async () => {
      const result = await uploadDocument(formData);
      setError(result.error);
    });
  }

  return (
    <form action={submitUpload} className="upload-form">
      <label className="upload-label" htmlFor="document-upload">
        Import a document
      </label>
      <input
        accept=".txt,.md,.docx"
        aria-describedby="upload-guidance"
        className="file-input"
        id="document-upload"
        name="file"
        onChange={() => setError(null)}
        required
        type="file"
      />
      <p className="upload-guidance" id="upload-guidance">
        Supported: .txt, .md, .docx · Max file size: 2 MB
      </p>
      <button
        className="secondary-button"
        disabled={isPending}
        type="submit"
      >
        {isPending ? "Importing…" : "Upload and open"}
      </button>
      {error && (
        <p className="upload-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
