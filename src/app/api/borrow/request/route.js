import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { createBorrowRequest } from "@/lib/action";

export async function POST(req) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

    const body = await req.json();
    const { bookId } = body || {};
    if (!bookId) return NextResponse.json({ error: "bookId required" }, { status: 400 });

    const userId = token?.id;
    const res = await createBorrowRequest(userId, bookId);

    if (res.error) return NextResponse.json({ error: res.error }, { status: 500 });
    return NextResponse.json({ success: true, id: res.id });
  } catch (err) {
    console.error("/api/borrow/request POST error", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
