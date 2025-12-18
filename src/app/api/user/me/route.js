import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { getUserByEmail } from "@/lib/action";

export async function GET(req) {
  try {
    // In route handlers the safe way to access the auth token is via next-auth's getToken
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

    const email = token?.email;
    if (!email) return NextResponse.json({ error: "Missing email" }, { status: 400 });

    const user = await getUserByEmail(email);
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    // Remove sensitive fields before sending to client
    const { password, ...publicUser } = user;
    return NextResponse.json({ user: publicUser });
  } catch (err) {
    console.error('/api/user/me error', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
