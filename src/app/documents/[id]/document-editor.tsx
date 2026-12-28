"use client";

import { useEffect, useRef, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { saveDocument } from "@/app/actions/documents";

type DocumentEditorProps = {
  canEdit: boolean;
  contentHtml: string;
  documentId: string;
  initialRevision: string;
};

const saveMessages = {
  saved: "Saved",
  saving: "Saving…",
  error: "Save failed. Retry or copy your changes before leaving.",
  conflict: "Another edit was saved. Copy your changes before reloading.",
  denied: "Edit access lost. Copy your changes before leaving.",
  oversize: "Document too large. Shorten it to resume saving.",
};
type SaveState = keyof typeof saveMessages;

export default function DocumentEditor({
  canEdit,
  contentHtml,
  documentId,
  initialRevision,
}: DocumentEditorProps) {
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const revision = useRef(initialRevision);
  const pending = useRef<string | null>(null);
  const writing = useRef(false);
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  async function flush() {
    if (writing.current || pending.current === null) return;
    writing.current = true;
    setSaveState("saving");
    try {
      while (pending.current !== null) {
        const html: string = pending.current;
        const result = await saveDocument(documentId, html, revision.current);
        if (result.status !== "saved") {
          setSaveState(result.status);
          return;
        }
        revision.current = result.revision;
        if (pending.current === html) pending.current = null;
      }
      setSaveState("saved");
    } catch {
      setSaveState("error");
    } finally {
      writing.current = false;
    }
  }

  const editor = useEditor({
    extensions: [StarterKit],
    content: contentHtml,
    editable: canEdit,
    immediatelyRender: false,
    onUpdate: ({ editor: currentEditor }) => {
      if (!canEdit) {
        return;
      }

      setSaveState("saving");
      if (timeout.current) {
        clearTimeout(timeout.current);
      }

      pending.current = currentEditor.getHTML();
      timeout.current = setTimeout(flush, 700);
    },
  });

  useEffect(() => {
    if (editor) {
      editor.setEditable(canEdit, false);
    }
  }, [canEdit, editor]);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (pending.current !== null) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      if (timeout.current) clearTimeout(timeout.current);
    };
  }, []);

  useEffect(() => {
    const back = document.querySelector<HTMLAnchorElement>(".back-link");
    const confirmLeave = (event: MouseEvent) => {
      if (pending.current !== null && !window.confirm("Discard unsaved changes?")) {
        event.preventDefault();
      }
    };
    back?.addEventListener("click", confirmLeave);
    return () => back?.removeEventListener("click", confirmLeave);
  }, []);

  if (!editor) {
    return <div className="editor-paper" aria-busy="true" />;
  }

  const runCommand = (command: () => void) => {
    command();
  };

  return (
    <>
      <div className="toolbar" role="toolbar" aria-label="Text formatting">
        <button
          aria-label="Bold"
          aria-pressed={editor.isActive("bold")}
          className={`toolbar-button${editor.isActive("bold") ? " active" : ""}`}
          disabled={!canEdit}
          onClick={() =>
            runCommand(() => editor.chain().focus().toggleBold().run())
          }
          type="button"
        >
          B
        </button>
        <button
          aria-label="Italic"
          aria-pressed={editor.isActive("italic")}
          className={`toolbar-button${editor.isActive("italic") ? " active" : ""}`}
          disabled={!canEdit}
          onClick={() =>
            runCommand(() => editor.chain().focus().toggleItalic().run())
          }
          type="button"
        >
          <i>I</i>
        </button>
        <button
          aria-label="Underline"
          aria-pressed={editor.isActive("underline")}
          className={`toolbar-button${editor.isActive("underline") ? " active" : ""}`}
          disabled={!canEdit}
          onClick={() =>
            runCommand(() => editor.chain().focus().toggleUnderline().run())
          }
          type="button"
        >
          <u>U</u>
        </button>
        <span className="toolbar-divider" />
        <button
          aria-label="Heading 1"
          aria-pressed={editor.isActive("heading", { level: 1 })}
          className={`toolbar-button${editor.isActive("heading", { level: 1 }) ? " active" : ""}`}
          disabled={!canEdit}
          onClick={() =>
            runCommand(() =>
              editor.chain().focus().toggleHeading({ level: 1 }).run(),
            )
          }
          type="button"
        >
          H1
        </button>
        <button
          aria-label="Heading 2"
          aria-pressed={editor.isActive("heading", { level: 2 })}
          className={`toolbar-button${editor.isActive("heading", { level: 2 }) ? " active" : ""}`}
          disabled={!canEdit}
          onClick={() =>
            runCommand(() =>
              editor.chain().focus().toggleHeading({ level: 2 }).run(),
            )
          }
          type="button"
        >
          H2
        </button>
        <span className="toolbar-divider" />
        <button
          aria-label="Bullet list"
          aria-pressed={editor.isActive("bulletList")}
          className={`toolbar-button${editor.isActive("bulletList") ? " active" : ""}`}
          disabled={!canEdit}
          onClick={() =>
            runCommand(() => editor.chain().focus().toggleBulletList().run())
          }
          type="button"
        >
          • List
        </button>
        <button
          aria-label="Numbered list"
          aria-pressed={editor.isActive("orderedList")}
          className={`toolbar-button${editor.isActive("orderedList") ? " active" : ""}`}
          disabled={!canEdit}
          onClick={() =>
            runCommand(() => editor.chain().focus().toggleOrderedList().run())
          }
          type="button"
        >
          1. List
        </button>
      </div>
      <div className="editor-paper">
        <EditorContent editor={editor} />
      </div>
      <footer className="editor-footer">
        <span>
          {canEdit ? (
            <span
              className="save-status"
              data-state={saveState === "saving" || saveState === "saved" ? saveState : "error"}
              aria-live="polite"
            >
              {saveMessages[saveState]}
              {saveState === "error" && (
                <button type="button" onClick={flush}>Retry</button>
              )}
            </span>
          ) : (
            <span className="read-only-note">You have view-only access.</span>
          )}
        </span>
        <span>Changes save automatically</span>
      </footer>
    </>
  );
}
