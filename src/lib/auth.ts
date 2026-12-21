import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const userCookie = "papertrail-user";

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const userId = cookieStore.get(userCookie)?.value;
  if (!userId) {
    return null;
  }

  return prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true },
  });
}
