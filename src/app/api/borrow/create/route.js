import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { query } from "@/lib/db";
import connection from "@/lib/db";

export async function POST(req) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const body = await req.json();
    const { bookId } = body;
    
    if (!bookId) {
      return NextResponse.json({ error: "bookId required" }, { status: 400 });
    }

    console.log("=== Starting borrow request ===");
    console.log("User ID:", token.id);
    console.log("Book ID:", bookId);

    // Check if book exists
    console.log("Testing query function...");
    const books = await query("SELECT id, stock FROM books WHERE id = ?", [bookId]);
    console.log("Query result:", books);

    if (!books || books.length === 0) {
      return NextResponse.json({ error: "Book not found" }, { status: 404 });
    }
    
    // Check for existing pending request
    const existing = await query(
      "SELECT id FROM borrow_requests WHERE user_id = ? AND book_id = ? AND status = 'pending'",
      [token.id, bookId]
    );

    if (existing && existing.length > 0) {
      return NextResponse.json({ error: "You already have a pending request for this book" }, { status: 400 });
    }

    // Insert borrow request (pending approval)
    const [result] = await connection.execute(
      "INSERT INTO borrow_requests (user_id, book_id, status, created_at) VALUES (?, ?, 'pending', NOW())",
      [token.id, bookId]
    );

    console.log("Insert result:", result);

    return NextResponse.json({ 
      success: true, 
      id: result.insertId
    });

  } catch (err) {
    console.error("=== ERROR ===");
    console.error("Message:", err.message);
    console.error("Stack:", err.stack);
    
    return NextResponse.json({ 
      error: "Server error",
      message: err.message,
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    }, { status: 500 });
  }
}