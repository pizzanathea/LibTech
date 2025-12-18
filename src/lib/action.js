"use server";

import bcrypt from "bcryptjs";
import connection from "./db";

/* ============================================================
   REGISTER USER
   ============================================================ */
export async function registerUser(formData) {
  try {
    const name = formData.get("name");
    const email = formData.get("email");
    const nisn = formData.get("nisn");
    const password = formData.get("password");

    if (!name || !email || !nisn || !password) {
      return { error: "Semua field harus diisi" };
    }

    // Cek email
    const [existingEmail] = await connection.execute(
      "SELECT id FROM users WHERE email = ?",
      [email]
    );
    if (existingEmail.length > 0) {
      return { error: "Email sudah terdaftar" };
    }

    // Cek NISN
    const [existingNisn] = await connection.execute(
      "SELECT id FROM users WHERE nisn = ?",
      [nisn]
    );
    if (existingNisn.length > 0) {
      return { error: "NISN sudah terdaftar" };
    }

    // Hash password (versi async)
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert — role memakai default database (siswa)
    await connection.execute(
      `INSERT INTO users (name, email, nisn, password)
       VALUES (?, ?, ?, ?)`,
      [name, email, nisn, hashedPassword]
    );

    return { success: true };

  } catch (err) {
    console.error("REGISTER ERROR:", err);
    return { error: "Terjadi kesalahan server" };
  }
}

/* ============================================================
   GET USER BY EMAIL
   ============================================================ */
export async function getUserByEmail(email) {
  const [rows] = await connection.execute(
    "SELECT * FROM users WHERE email = ?",
    [email]
  );

  return rows[0] || null;
}

/* ============================================================
   CREATE BORROW REQUEST
   ============================================================ */
export async function createBorrowRequest(userId, bookId) {
  try {
    if (!userId || !bookId) return { error: "Missing parameters" };

    // Cek apakah user punya pending request untuk buku ini
    const [existing] = await connection.execute(
      `SELECT id FROM borrow_requests 
       WHERE user_id = ? AND book_id = ? AND status = 'pending'`,
      [userId, bookId]
    );

    if (existing.length > 0) {
      return { error: "Anda sudah memiliki permintaan peminjaman untuk buku ini." };
    }

    const [res] = await connection.execute(
      `INSERT INTO borrow_requests (user_id, book_id, status, created_at)
       VALUES (?, ?, 'pending', NOW())`,
      [userId, bookId]
    );

    return { success: true, id: res.insertId };

  } catch (err) {
    console.error("createBorrowRequest ERROR:", err);
    return { error: "Terjadi kesalahan server" };
  }
}

/* ============================================================
   GET PENDING BORROW REQUESTS (ADMIN / PETUGAS)
   ============================================================ */
export async function getPendingBorrowRequests() {
  try {
    const [rows] = await connection.execute(
      `SELECT 
          r.id, r.user_id, r.book_id, r.status, r.created_at,
          u.name AS user_name, u.email AS user_email,
          b.title AS book_title, b.author AS book_author
       FROM borrow_requests r
       LEFT JOIN users u ON r.user_id = u.id
       LEFT JOIN books b ON r.book_id = b.id
       WHERE r.status = 'pending'
       ORDER BY r.created_at DESC`
    );

    return rows;

  } catch (err) {
    console.error("getPendingBorrowRequests ERROR:", err);
    return [];
  }
}

/* ============================================================
   APPROVE BORROW REQUEST (ADMIN / PETUGAS)
   ============================================================ */
export async function approveBorrowRequest(requestId, approverId) {
  const conn = await connection.getConnection();

  try {
    await conn.beginTransaction();

    // Lock request
    const [reqRows] = await conn.execute(
      `SELECT * FROM borrow_requests WHERE id = ? FOR UPDATE`,
      [requestId]
    );

    const request = reqRows[0];
    if (!request) throw new Error("Request not found");
    if (request.status !== "pending") throw new Error("Request already processed");

    // Lock book
    const [bookRows] = await conn.execute(
      `SELECT * FROM books WHERE id = ? FOR UPDATE`,
      [request.book_id]
    );

    const book = bookRows[0];
    if (!book) throw new Error("Book not found");
    if (book.stock <= 0) throw new Error("Book is out of stock");

    // Insert borrows
    const [insertRes] = await conn.execute(
      `INSERT INTO borrows (user_id, book_id, borrowed_at, due_date, status)
       VALUES (?, ?, NOW(), DATE_ADD(NOW(), INTERVAL 14 DAY), 'borrowed')`,
      [request.user_id, request.book_id]
    );

    // Update stock
    await conn.execute(
      `UPDATE books SET stock = stock - 1 WHERE id = ?`,
      [request.book_id]
    );

    // Update request -> approved
    await conn.execute(
      `UPDATE borrow_requests
       SET status = 'approved', approver_id = ?, approved_at = NOW()
       WHERE id = ?`,
      [approverId || null, requestId]
    );

    await conn.commit();

    return { success: true, borrowId: insertRes.insertId };

  } catch (err) {
    await conn.rollback();
    console.error("approveBorrowRequest ERROR:", err);
    return { error: err.message || "Terjadi kesalahan" };

  } finally {
    conn.release();
  }
}
