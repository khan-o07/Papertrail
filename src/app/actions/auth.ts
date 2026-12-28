"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

import { demoEmails, demoEnabled, userCookie } from "@/lib/demo";

export async function login(formData: FormData) {
  if (!demoEnabled()) redirect("/login");
  const userId = formData.get("userId");
  if (typeof userId !== "string" || userId.length === 0) {
    throw new Error("Choose a user to sign in.");
  }

  const user = await prisma.user.findUnique({
    where: { id: userId, email: { in: demoEmails } },
    select: { id: true },
  });

  if (!user) {
    throw new Error("That user account was not found. Seed the database and try again.");
  }

  const cookieStore = await cookies();
  cookieStore.set(userCookie, user.id, {
    httpOnly: true,
    maxAge: 60 * 60 * 24 * 30,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  redirect("/");
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete(userCookie);
  redirect("/login");
}
