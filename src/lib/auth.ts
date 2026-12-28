import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

import { demoEmails, demoEnabled, userCookie } from "./demo";

export async function getCurrentUser() {
  if (!demoEnabled()) return null;
  const cookieStore = await cookies();
  const userId = cookieStore.get(userCookie)?.value;
  if (!userId) {
    return null;
  }

  return prisma.user.findUnique({
    where: { id: userId, email: { in: demoEmails } },
    select: { id: true, name: true, email: true },
  });
}
