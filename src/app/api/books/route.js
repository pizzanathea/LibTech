import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import connection from "@/lib/db";

/* ========================================================
   GET — Ambil semua buku
======================================================== */
export async function GET() {
  try {
    const [rows] = await connection.execute(`SELECT * FROM books ORDER BY id DESC`);
    return NextResponse.json(rows);
  } catch (err) {
    console.error("GET BOOKS ERROR:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

/* ========================================================
   POST — Tambah buku baru
   Body:
   {
     "title": "...",
     "author": "...",
     "publisher": "...",
     "year": 2023,
     "stock": 10
   }
======================================================== */

export async function POST(req) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token || token.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { title, author, publisher, year, stock } = body;

    if (!title || !author) {
      return NextResponse.json({ error: "Title dan author wajib diisi" }, { status: 400 });
    }

    const [result] = await connection.execute(
      `INSERT INTO books (title, author, publisher, year, stock)
       VALUES (?, ?, ?, ?, ?)`,
      [title, author, publisher || null, year || null, stock || 1]
    );

    const [rows] = await connection.execute(`SELECT id, title, author, publisher, year, stock, created_at FROM books WHERE id = ?`, [result.insertId]);

    return NextResponse.json({ success: true, book: rows[0] }, { status: 201 });

  } catch (err) {
    console.error("CREATE BOOK ERROR:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

/* ========================================================
   PUT — Update buku
   Body:
   {
     "id": 5,
     "data": {
        "title": "...",
        "author": "...",
        "publisher": "...",
        "year": 2024,
        "stock": 20
     }
   }
======================================================== */
export async function PUT(req) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token || token.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { id, data } = body;

    if (!id) {
      return NextResponse.json({ error: "ID buku wajib diberikan" }, { status: 400 });
    }

    const { title, author, publisher, year, stock } = data;

    await connection.execute(
      `UPDATE books SET title=?, author=?, publisher=?, year=?, stock=? WHERE id=?`,
      [title, author, publisher || null, year || null, stock, id]
    );

    return NextResponse.json({ success: true });

  } catch (err) {
    console.error("UPDATE BOOK ERROR:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

/* ========================================================
   DELETE — Hapus buku
   Body:
   { "id": 10 }
======================================================== */
export async function DELETE(req) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token || token.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await req.json();

    if (!id) {
      return NextResponse.json({ error: "ID buku wajib diberikan" }, { status: 400 });
    }

    await connection.execute(`DELETE FROM books WHERE id = ?`, [id]);

    return NextResponse.json({ success: true });

  } catch (err) {
    console.error("DELETE BOOK ERROR:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
