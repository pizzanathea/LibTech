import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import pool from "@/lib/db";

export async function GET(req) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    console.log('[GET /api/borrow/activity] token:', token);

    if (!token) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const role = token?.role;
    console.log('[GET /api/borrow/activity] role:', role);

    // Allow any authenticated user to fetch recent activity.
    // The dashboard itself restricts UI to petugas role client-side.

    // Fetch recent activity: latest 10 borrow/return activities
    const [rows] = await pool.execute(`
      SELECT 
        b.id,
        u.name as name,
        bo.title as book,
        b.borrowed_at as date,
        b.status,
        b.due_date,
        CASE 
          WHEN b.status = 'borrowed' AND b.due_date < NOW() THEN 'Terlambat'
          WHEN b.status = 'borrowed' THEN 'Dipinjam'
          WHEN b.status = 'returned' THEN 'Dikembalikan'
          ELSE 'Lainnya'
        END as displayStatus
      FROM borrows b
      JOIN users u ON b.user_id = u.id
      JOIN books bo ON b.book_id = bo.id
      ORDER BY b.borrowed_at DESC
      LIMIT 10
    `);

    return NextResponse.json({ activity: rows });
  } catch (error) {
    console.error("Error fetching activity:", error);
    return NextResponse.json(
      { error: "Failed to fetch activity", details: error.message },
      { status: 500 }
    );
  }
}
