"use server";

import { getServerSession as nextGetServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

/**
 * Simple wrapper letting server components call getServerSession(authOptions)
 * Usage: const session = await getServerAuthSession();
 */
export async function getServerAuthSession() {
  return await nextGetServerSession(authOptions);
}

export default getServerAuthSession;
