import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { query } from "@/lib/db";

/**
 * GET /api/borrow/active
 * Returns the authenticated user's currently active borrows
 */
export async function GET(req) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const userId = token?.id;

    // Fetch active/borrowed books
    const active = await query(
      `SELECT 
        b.id,
        b.book_id,
        bk.title,
        bk.author,
        b.borrowed_at,
        b.due_date,
        b.status
       FROM borrows b
       LEFT JOIN books bk ON b.book_id = bk.id
       WHERE b.user_id = ? AND b.status = 'borrowed'
       ORDER BY b.due_date ASC`,
      [userId]
    );

    return NextResponse.json({ active: active || [] });
  } catch (err) {
    console.error("/api/borrow/active error", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
