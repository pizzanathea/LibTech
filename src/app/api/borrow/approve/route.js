import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { approveBorrowRequest } from "@/lib/action";

export async function POST(req) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

    const role = token?.role;
    if (!role || (role !== "admin" && role !== "petugas")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { requestId } = body || {};
    if (!requestId) return NextResponse.json({ error: "requestId required" }, { status: 400 });

    const approverId = token?.id;
    const res = await approveBorrowRequest(requestId, approverId);

    if (res.error) return NextResponse.json({ error: res.error }, { status: 400 });
    return NextResponse.json({ success: true, borrowId: res.borrowId });
  } catch (err) {
    console.error("/api/borrow/approve POST error", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
