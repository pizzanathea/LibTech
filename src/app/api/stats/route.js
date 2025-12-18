import { NextResponse } from "next/server";
import pool from "@/lib/db";

export async function GET(req) {
  try {
    // Total books
    const [booksResult] = await pool.execute(`SELECT COUNT(*) as total FROM books`);
    const totalBooks = booksResult[0]?.total || 0;

    // Available stock (sum of all stock)
    const [stockResult] = await pool.execute(`SELECT SUM(stock) as available FROM books`);
    const availableStock = stockResult[0]?.available || 0;

    // Active borrows (status = 'borrowed')
    const [activeBorrowsResult] = await pool.execute(`SELECT COUNT(*) as active FROM borrows WHERE status = 'borrowed'`);
    const activeBorrows = activeBorrowsResult[0]?.active || 0;

    // Pending requests (borrow_requests with status = 'pending')
    const [pendingResult] = await pool.execute(`SELECT COUNT(*) as pending FROM borrow_requests WHERE status = 'pending'`);
    const pendingRequests = pendingResult[0]?.pending || 0;

    // Total fines (estimated: overdue borrows * 5000 per day overdue, or simple calculation)
    // For now, a simple mock: count overdue items and multiply by a flat fee
    const [overdueResult] = await pool.execute(`
      SELECT COUNT(*) as overdue FROM borrows 
      WHERE status = 'borrowed' AND due_date < NOW()
    `);
    const overdueCount = overdueResult[0]?.overdue || 0;
    const totalFines = overdueCount * 15000; // Rp 15,000 per overdue item as example

    return NextResponse.json({
      totalBooks,
      availableStock,
      activeBorrows,
      pendingRequests,
      totalFines,
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch stats", details: error.message },
      { status: 500 }
    );
  }
}
