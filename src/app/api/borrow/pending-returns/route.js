import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { query } from "@/lib/db";

/**
 * GET /api/borrow/pending-returns
 * Returns books that users are attempting to return (needs validation by petugas)
 * For now, returns all borrowed books that could be returned
 */
export async function GET(req) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    // Only petugas and admin can view pending returns
    const role = token?.role;
    if (!role || (role !== 'petugas' && role !== 'admin')) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Fetch all currently borrowed books (status = 'borrowed')
    // These are the ones that could be returned
    const pendingReturns = await query(
      `SELECT 
        b.id,
        b.user_id,
        b.book_id,
        b.borrowed_at,
        b.due_date,
        b.status,
        bk.title AS book_title,
        bk.author AS book_author,
        u.name AS user_name,
        u.email AS user_email,
        CASE 
          WHEN b.due_date < NOW() THEN 'overdue'
          ELSE 'normal'
        END AS return_status
       FROM borrows b
       LEFT JOIN books bk ON b.book_id = bk.id
       LEFT JOIN users u ON b.user_id = u.id
       WHERE b.status = 'borrowed'
       ORDER BY b.due_date ASC`,
      []
    );

    return NextResponse.json({ pendingReturns: pendingReturns || [] });
  } catch (err) {
    console.error("/api/borrow/pending-returns error", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

/**
 * POST /api/borrow/pending-returns
 * Validate and mark a borrow as returned
 */
export async function POST(req) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const role = token?.role;
    if (!role || (role !== 'petugas' && role !== 'admin')) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { borrowId, condition } = body;

    if (!borrowId) {
      return NextResponse.json({ error: "borrowId required" }, { status: 400 });
    }

    // Mark borrow as returned and set return date
    await query(
      `UPDATE borrows 
       SET status = 'returned', returned_at = NOW()
       WHERE id = ?`,
      [borrowId]
    );

    // Also need to increment book stock back
    const borrow = await query(
      `SELECT book_id FROM borrows WHERE id = ?`,
      [borrowId]
    );

    if (borrow && borrow.length > 0) {
      await query(
        `UPDATE books SET stock = stock + 1 WHERE id = ?`,
        [borrow[0].book_id]
      );
    }

    return NextResponse.json({ success: true, message: "Book return validated" });
  } catch (err) {
    console.error("/api/borrow/pending-returns POST error", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
