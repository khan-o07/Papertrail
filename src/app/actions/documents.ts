"use server";

import { revalidatePath } from "next/cache";
import { forbidden, notFound, redirect } from "next/navigation";
import mammoth from "mammoth";
import { marked } from "marked";
import sanitizeHtml from "sanitize-html";
import { getCurrentUser } from "@/lib/auth";
import { canEditDocument } from "@/lib/documents";
import { prisma } from "@/lib/prisma";
import {
  isShareRole,
  MAX_DOCUMENT_TITLE_LENGTH,
  normalizeEmail,
  parseDocumentTitle,
} from "@/lib/validation";

const maxUploadBytes = 2 * 1024 * 1024;
const supportedExtensions = new Set([".txt", ".md", ".docx"]);
const importedHtmlOptions = {
  allowedTags: [
    "a",
    "b",
    "blockquote",
    "br",
    "code",
    "del",
    "em",
    "h1",
    "h2",
    "h3",
    "hr",
    "i",
    "li",
    "ol",
    "p",
    "pre",
    "s",
    "strike",
    "strong",
    "u",
    "ul",
  ],
  allowedAttributes: {
    a: ["href", "title", "target", "rel"],
  },
  allowedSchemes: ["http", "https", "mailto"],
  allowProtocolRelative: false,
};

export type UploadDocumentState = {
  error: string | null;
};

export type ShareDocumentResult = {
  error: string | null;
  success: boolean;
};

export type FormActionResult = {
  error: string | null;
};

function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function textToHtml(text: string) {
  const paragraphs = text.replace(/\r\n?/g, "\n").split(/\n{2,}/);
  return paragraphs
    .map((paragraph) => {
      const escaped = escapeHtml(paragraph).replace(/\n/g, "<br>");
      return `<p>${escaped || "<br>"}</p>`;
    })
    .join("");
}

async function convertUploadedFile(file: File, extension: string) {
  let html: string;

  if (extension === ".txt") {
    html = textToHtml(await file.text());
  } else if (extension === ".md") {
    html = await marked.parse(await file.text());
  } else {
    const result = await mammoth.convertToHtml({
      buffer: Buffer.from(await file.arrayBuffer()),
    });
    html = result.value;
  }

  return sanitizeHtml(html, importedHtmlOptions);
}

export async function createDocument(
  formData: FormData,
): Promise<FormActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const requestedTitle = formData.get("title");
  const parsedTitle = parseDocumentTitle(
    requestedTitle === null ? "" : requestedTitle,
  );
  if (parsedTitle.title === null) {
    return { error: parsedTitle.error };
  }
  const title = parsedTitle.title;

  const document = await prisma.document.create({
    data: {
      title: title || "Untitled document",
      ownerId: user.id,
    },
    select: { id: true },
  });

  revalidatePath("/");
  redirect(`/documents/${document.id}`);
}

export async function uploadDocument(
  formData: FormData,
): Promise<UploadDocumentState> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const uploadedFile = formData.get("file");
  if (!(uploadedFile instanceof File)) {
    return { error: "Choose a file to upload." };
  }

  const extension = uploadedFile.name.match(/\.[^.]+$/)?.[0].toLowerCase() ?? "";
  if (!supportedExtensions.has(extension)) {
    return {
      error: "Unsupported file type. Upload a .txt, .md, or .docx file.",
    };
  }
  if (uploadedFile.size > maxUploadBytes) {
    return { error: "The file is larger than the 2 MB upload limit." };
  }

  let contentHtml: string;
  try {
    contentHtml = await convertUploadedFile(uploadedFile, extension);
  } catch (error) {
    console.error("Failed to convert uploaded document", error);
    return {
      error: "We couldn't read that file. Check its format and try again.",
    };
  }

  const title =
    uploadedFile.name
      .replace(/\.[^.]+$/, "")
      .trim()
      .slice(0, MAX_DOCUMENT_TITLE_LENGTH) ||
    "Untitled document";
  const document = await prisma.document.create({
    data: {
      title,
      contentHtml: contentHtml || "<p></p>",
      ownerId: user.id,
    },
    select: { id: true },
  });

  revalidatePath("/");
  redirect(`/documents/${document.id}`);
}

export async function renameDocument(
  formData: FormData,
): Promise<FormActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const documentId = formData.get("documentId");
  const titleValue = formData.get("title");
  const parsedTitle = parseDocumentTitle(titleValue, true);

  if (typeof documentId !== "string" || documentId.length === 0) {
    return { error: "Select a document to rename it." };
  }
  if (parsedTitle.title === null) {
    return { error: parsedTitle.error };
  }
  if (!(await canEditDocument(documentId, user.id))) {
    forbidden();
  }

  await prisma.document.update({
    where: { id: documentId },
    data: { title: parsedTitle.title },
  });

  revalidatePath("/");
  revalidatePath(`/documents/${documentId}`);
  return { error: null };
}

export async function shareDocument(
  formData: FormData,
): Promise<ShareDocumentResult> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const documentId = formData.get("documentId");
  const emailValue = formData.get("email");
  const roleValue = formData.get("role");
  const email = normalizeEmail(emailValue);

  if (typeof documentId !== "string" || documentId.length === 0) {
    return { error: "Select a document to share.", success: false };
  }
  if (!email) {
    return { error: "Enter a valid email address.", success: false };
  }
  if (!isShareRole(roleValue)) {
    return { error: "Choose View or Edit access.", success: false };
  }

  const document = await prisma.document.findUnique({
    where: { id: documentId },
    select: { id: true, ownerId: true },
  });
  if (!document) {
    notFound();
  }
  if (document.ownerId !== user.id) {
    forbidden();
  }

  const recipient = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });
  if (!recipient) {
    return {
      error: "No account exists for that email address.",
      success: false,
    };
  }
  if (recipient.id === user.id) {
    return {
      error: "You already have owner access to this document.",
      success: false,
    };
  }

  await prisma.share.upsert({
    where: {
      documentId_userId: {
        documentId: document.id,
        userId: recipient.id,
      },
    },
    create: {
      documentId: document.id,
      userId: recipient.id,
      role: roleValue,
    },
    update: { role: roleValue },
  });

  revalidatePath("/");
  revalidatePath(`/documents/${document.id}`);
  return { error: null, success: true };
}

export async function deleteDocument(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const documentId = formData.get("documentId");
  if (typeof documentId !== "string" || documentId.length === 0) {
    throw new Error("A document must be selected to delete it.");
  }

  const document = await prisma.document.findUnique({
    where: { id: documentId },
    select: { id: true, ownerId: true },
  });
  if (!document) {
    notFound();
  }
  if (document.ownerId !== user.id) {
    forbidden();
  }

  await prisma.document.delete({ where: { id: document.id } });
  revalidatePath("/");
  revalidatePath(`/documents/${document.id}`);
}

export async function saveDocument(documentId: string, contentHtml: string) {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("You must be signed in to save this document.");
  }
  if (
    typeof documentId !== "string" ||
    documentId.length === 0 ||
    typeof contentHtml !== "string" ||
    contentHtml.length > 500_000
  ) {
    throw new Error("The document content is invalid or too large to save.");
  }
  if (!(await canEditDocument(documentId, user.id))) {
    forbidden();
  }

  await prisma.document.update({
    where: { id: documentId },
    data: { contentHtml },
  });
}
