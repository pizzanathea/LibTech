import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { query } from "@/lib/db";

/**
 * GET /api/borrow/history
 * Returns the authenticated user's borrow history (completed/returned books)
 */
export async function GET(req) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const userId = token?.id;

    // Fetch returned/completed borrows
    const history = await query(
      `SELECT 
        b.id,
        b.book_id,
        bk.title,
        bk.author,
        b.borrowed_at,
        b.returned_at,
        b.due_date,
        b.status
       FROM borrows b
       LEFT JOIN books bk ON b.book_id = bk.id
       WHERE b.user_id = ? AND b.status IN ('returned', 'overdue')
       ORDER BY b.returned_at DESC
       LIMIT 50`,
      [userId]
    );

    return NextResponse.json({ history: history || [] });
  } catch (err) {
    console.error("/api/borrow/history error", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
