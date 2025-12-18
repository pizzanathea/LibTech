import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import connection from "@/lib/db";

/* ============================================================
   GET BOOK BY ID
============================================================ */
export async function GET(req, { params }) {
  try {
    const { id } =await  params;

    const [rows] = await connection.execute(
      "SELECT * FROM books WHERE id = ?",
      [id]
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "Book not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(rows[0]);

  } catch (err) {
    console.error("GET BOOK ERROR:", err);
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}

/* ============================================================
   UPDATE BOOK (PUT)
============================================================ */
export async function PUT(req, { params }) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

    if (!token || token.role !== "admin") {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await req.json();

    if (!body || Object.keys(body).length === 0) {
      return NextResponse.json(
        { error: "No fields to update" },
        { status: 400 }
      );
    }

    // Build dynamic update
    const fields = Object.keys(body).map((key) => `${key} = ?`);
    const values = [...Object.values(body), id];

    const query = `UPDATE books SET ${fields.join(", ")} WHERE id = ?`;

    const [result] = await connection.execute(query, values);

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { error: "Book not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });

  } catch (err) {
    console.error("UPDATE BOOK ERROR:", err);
    return NextResponse.json(
      { error: err.sqlMessage || "Server error" },
      { status: 500 }
    );
  }
}

/* ============================================================
   DELETE BOOK (AUTO DELETE borrows → because CASCADE)
============================================================ */
export async function DELETE(req, { params }) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

    if (!token || token.role !== "admin") {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    const { id } = await params;

    // hapus buku (borrows ikut hilang karena ON DELETE CASCADE)
    const [result] = await connection.execute(
      "DELETE FROM books WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { error: "Book not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });

  } catch (err) {
    console.error("DELETE BOOK ERROR:", err);
    return NextResponse.json(
      { error: err.sqlMessage || "Server error" },
      { status: 500 }
    );
  }
}
