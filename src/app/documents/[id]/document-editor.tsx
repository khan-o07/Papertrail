"use client";

import { useEffect, useRef, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { saveDocument } from "@/app/actions/documents";

type DocumentEditorProps = {
  canEdit: boolean;
  contentHtml: string;
  documentId: string;
};

type SaveState = "saved" | "saving" | "error";

export default function DocumentEditor({
  canEdit,
  contentHtml,
  documentId,
}: DocumentEditorProps) {
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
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

      const updatedHtml = currentEditor.getHTML();
      timeout.current = setTimeout(async () => {
        try {
          await saveDocument(documentId, updatedHtml);
          setSaveState("saved");
        } catch {
          setSaveState("error");
        }
      }, 700);
    },
  });

  useEffect(() => {
    if (editor) {
      editor.setEditable(canEdit);
    }
  }, [canEdit, editor]);

  useEffect(
    () => () => {
      if (timeout.current) {
        clearTimeout(timeout.current);
      }
    },
    [],
  );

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
              data-state={saveState === "error" ? "error" : "saved"}
              aria-live="polite"
            >
              {saveState === "saving"
                ? "Saving…"
                : saveState === "error"
                  ? "Save failed. Keep this page open and try again."
                  : "Saved"}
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
