"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function AdminBooksPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: "", author: "", publisher: "", year: "", stock: 1 });
  const [error, setError] = useState(null);

  useEffect(() => {
    if (status === "loading") return;
    if (!session) return router.push("/login");
    if (session.user.role !== "admin") return router.push("/login");
  }, [session, status, router]);

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/books");
      const data = await res.json();
      setBooks(data || []);
    } catch (err) {
      console.error(err);
      setBooks([]);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      setError(null);
      const res = await fetch("/api/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          title: form.title,
          author: form.author,
          publisher: form.publisher,
          year: form.year ? Number(form.year) : null,
          stock: Number(form.stock) || 1,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create book");
      // prepend created book if returned
      if (data.book) setBooks((s) => [data.book, ...s]);
      setForm({ title: "", author: "", publisher: "", year: "", stock: 1 });
    } catch (err) {
      console.error(err);
      setError(err.message);
    }
  };

  const handleUpdateStock = async (id, newStock) => {
    try {
      const res = await fetch(`/api/books/${id}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock: Number(newStock) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update");
      // refresh list
      fetchBooks();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Hapus buku ini?")) return;
    try {
      const res = await fetch(`/api/books/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete");
      setBooks((s) => s.filter((b) => b.id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Manajemen Buku (Admin)</h1>

      <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
        <input name="title" placeholder="Judul" value={form.title} onChange={handleChange} className="p-2 border rounded" />
        <input name="author" placeholder="Author" value={form.author} onChange={handleChange} className="p-2 border rounded" />
        <input name="publisher" placeholder="Publisher" value={form.publisher} onChange={handleChange} className="p-2 border rounded" />
        <input name="year" placeholder="Year" value={form.year} onChange={handleChange} className="p-2 border rounded" />
        <input name="stock" type="number" placeholder="Stock" value={form.stock} onChange={handleChange} className="p-2 border rounded" />
        <div>
          <button className="px-4 py-2 bg-blue-600 text-white rounded" type="submit">Tambah Buku</button>
        </div>
      </form>

      {error && <p className="text-red-500 mb-4">{error}</p>}

      <div className="overflow-auto bg-white rounded shadow border">
        <table className="w-full text-left">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3">ID</th>
              <th className="p-3">Judul</th>
              <th className="p-3">Author</th>
              <th className="p-3">Publisher</th>
              <th className="p-3">Year</th>
              <th className="p-3">Stock</th>
              <th className="p-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="p-4">Loading...</td></tr>
            ) : books.length === 0 ? (
              <tr><td colSpan={7} className="p-4">Belum ada buku</td></tr>
            ) : (
              books.map((b) => (
                <tr key={b.id} className="border-t">
                  <td className="p-3">{b.id}</td>
                  <td className="p-3">{b.title}</td>
                  <td className="p-3">{b.author}</td>
                  <td className="p-3">{b.publisher}</td>
                  <td className="p-3">{b.year}</td>
                  <td className="p-3">
                    <input
                      type="number"
                      defaultValue={b.stock}
                      className="w-20 p-1 border rounded"
                      onBlur={(e) => {
                        const val = Number(e.target.value);
                        if (!Number.isNaN(val)) handleUpdateStock(b.id, val);
                      }}
                    />
                  </td>
                  <td className="p-3">
                    <button onClick={() => handleDelete(b.id)} className="px-3 py-1 bg-red-600 text-white rounded">Hapus</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
