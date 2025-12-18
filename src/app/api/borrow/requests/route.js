import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { query } from "@/lib/db";

/**
 * GET /api/borrow/requests
 * Returns the authenticated user's pending borrow requests
 */
export async function GET(req) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const userId = token?.id;

    // Fetch pending borrow requests
    const requests = await query(
      `SELECT 
        r.id,
        r.book_id,
        r.status,
        r.created_at,
        r.approved_at,
        bk.title,
        bk.author
       FROM borrow_requests r
       LEFT JOIN books bk ON r.book_id = bk.id
       WHERE r.user_id = ? AND r.status IN ('pending', 'approved')
       ORDER BY r.created_at DESC`,
      [userId]
    );

    return NextResponse.json({ requests: requests || [] });
  } catch (err) {
    console.error("/api/borrow/requests error", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
