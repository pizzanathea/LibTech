import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { getPendingBorrowRequests } from "@/lib/action";

export async function GET(req) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    console.log('[GET /api/borrow/pending] token:', token);
    
    if (!token) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

    const role = token?.role;
    console.log('[GET /api/borrow/pending] role:', role);
    
    if (!role || (role !== 'admin' && role !== 'petugas')) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const pending = await getPendingBorrowRequests();
    return NextResponse.json({ pending });
  } catch (err) {
    console.error('/api/borrow/pending error', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
