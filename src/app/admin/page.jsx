"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import LayoutAdmin from "../components/layoutAdmin";

// ============= COMPONENTS =============

const StatCard = ({ title, value, isCurrency }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3 }}
    className="bg-white border border-gray-200 rounded-2xl shadow-sm p-5 hover:shadow-md transition h-full flex flex-col justify-between min-h-[140px] md:min-h-[180px]"
  >
    <h4 className="text-gray-500 uppercase text-sm font-medium">{title}</h4>
    <p className="text-3xl md:text-4xl font-bold mt-2 text-gray-900">
      {isCurrency ? `Rp ${value.toLocaleString("id-ID")}` : value}
    </p>
  </motion.div>
);

const SectionCard = ({ title, children }) => (
  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden w-full">
    <div className="px-5 py-3 bg-[#2563EB] text-white font-bold text-sm">
      {title}
    </div>
    <div className="p-5">{children}</div>
  </div>
);

// ============= MAIN PAGE =============

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [stats, setStats] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [books, setBooks] = useState([]);
  const [loadingBooks, setLoadingBooks] = useState(true);
  const [bookForm, setBookForm] = useState({
    title: "",
    author: "",
    publisher: "",
    year: "",
    stock: 1,
  });
  const [bookError, setBookError] = useState(null);

  // Redirect unauthorized users
  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    else if (status === "authenticated" && session?.user?.role !== "admin")
      router.push("/");
  }, [status, session, router]);

  // Fetch stats
  const fetchStats = async () => {
    try {
      setLoadingStats(true);
      const res = await fetch("/api/stats", { credentials: "include" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to fetch stats");
      
      // Transform API response to stats array format
      const statsArray = [
        { id: 1, title: "Total Buku", value: data.totalBooks || 0, color: "blue" },
        { id: 2, title: "Stok Tersedia", value: data.availableStock || 0, color: "green" },
        { id: 3, title: "Pinjaman Aktif", value: data.activeBorrows || 0, color: "yellow" },
        { id: 4, title: "Pengajuan Baru", value: data.pendingRequests || 0, color: "orange" },
        { id: 5, title: "Total Denda", value: data.totalFines || 0, color: "red", isCurrency: true },
      ];
      setStats(statsArray);
    } catch (err) {
      console.error("fetch /api/stats failed", err);
      setStats([]);
    } finally {
      setLoadingStats(false);
    }
  };

  useEffect(() => {
    if (status === "authenticated") {
      fetchStats();
      // Refresh stats every 30 seconds
      const interval = setInterval(fetchStats, 30000);
      return () => clearInterval(interval);
    }
  }, [status]);

  // Redirect unauthorized users
  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    else if (status === "authenticated" && session?.user?.role !== "admin")
      router.push("/");
  }, [status, session, router]);

  // Fetch book list
  const fetchBooks = async () => {
    try {
      setLoadingBooks(true);
      const res = await fetch("/api/books", { credentials: "include" });
      const data = await res.json();
      setBooks(Array.isArray(data) ? data : data.books || []);
    } catch (err) {
      console.error(err);
      setBooks([]);
    } finally {
      setLoadingBooks(false);
    }
  };

  useEffect(() => {
    if (status === "authenticated") fetchBooks();
  }, [status]);

  const handleCreateBook = async (e) => {
    e.preventDefault();

    try {
      setBookError(null);
      const res = await fetch("/api/books", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: bookForm.title,
          author: bookForm.author,
          publisher: bookForm.publisher,
          year: Number(bookForm.year) || null,
          stock: Number(bookForm.stock) || 1,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create book");

      if (data.book) setBooks((prev) => [data.book, ...prev]);

      setBookForm({ title: "", author: "", publisher: "", year: "", stock: 1 });
    } catch (err) {
      setBookError(err.message);
    }
  };

  const handleUpdateStock = async (id, val) => {
    try {
      const res = await fetch(`/api/books/${id}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock: Number(val) }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      fetchBooks();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteBook = async (id) => {
    if (!confirm("Hapus buku ini?")) return;
    try {
      const res = await fetch(`/api/books/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setBooks((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  if (status === "loading" || loadingStats) {
    return (
      <LayoutAdmin>
        <div className="min-h-screen flex items-center justify-center">
          Loading...
        </div>
      </LayoutAdmin>
    );
  }

  if (status === "authenticated" && session?.user?.role !== "admin") {
    return (
      <LayoutAdmin>
        <div className="min-h-screen flex items-center justify-center text-xl">
          Kamu tidak memiliki akses.
        </div>
      </LayoutAdmin>
    );
  }

  return (
    <LayoutAdmin>
      <h1 className="text-3xl font-bold text-gray-800 mb-8 border-b pb-2">
        Dashboard Admin
      </h1>

      {/* STATS */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 mb-10">
        {stats.map((s) => (
          <StatCard key={s.id} {...s} />
        ))}
      </div>

      {/* MANAGEMEN BUKU (FULL WIDTH) */}
      <SectionCard title="Manajemen Buku">
        <form
          onSubmit={handleCreateBook}
          className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4"
        >
          <input
            placeholder="Judul"
            value={bookForm.title}
            onChange={(e) =>
              setBookForm({ ...bookForm, title: e.target.value })
            }
            className="p-2 border rounded"
          />

          <input
            placeholder="Author"
            value={bookForm.author}
            onChange={(e) =>
              setBookForm({ ...bookForm, author: e.target.value })
            }
            className="p-2 border rounded"
          />

          <input
            placeholder="Publisher"
            value={bookForm.publisher}
            onChange={(e) =>
              setBookForm({ ...bookForm, publisher: e.target.value })
            }
            className="p-2 border rounded"
          />

          <input
            placeholder="Year"
            value={bookForm.year}
            onChange={(e) =>
              setBookForm({ ...bookForm, year: e.target.value })
            }
            className="p-2 border rounded"
          />

          <input
            type="number"
            placeholder="Stock"
            value={bookForm.stock}
            onChange={(e) =>
              setBookForm({ ...bookForm, stock: e.target.value })
            }
            className="p-2 border rounded"
          />

          <button
            className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
            type="submit"
          >
            Tambah Buku
          </button>
        </form>

        {bookError && <p className="text-red-500 mb-3">{bookError}</p>}

        {/* TABLE FULL WIDTH */}
        <div className="w-full overflow-x-auto bg-white rounded shadow border">
          <table className="w-full table-auto min-w-[800px] text-left divide-y divide-gray-100">
            <thead className="bg-gray-50 text-gray-700">
              <tr>
                <th className="p-3 text-xs font-medium">ID</th>
                <th className="p-3 text-xs font-medium">Judul</th>
                <th className="p-3 text-xs font-medium">Author</th>
                <th className="p-3 text-xs font-medium">Stock</th>
                <th className="p-3 text-xs font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loadingBooks ? (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-gray-500">
                    Loading...
                  </td>
                </tr>
              ) : books.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-gray-500">
                    Belum ada buku
                  </td>
                </tr>
              ) : (
                books.map((b) => (
                  <tr key={b.id} className="hover:bg-gray-50">
                    <td className="p-3 text-sm text-gray-600">{b.id}</td>
                    <td className="p-3 text-sm font-medium text-gray-800">
                      {b.title}
                    </td>
                    <td className="p-3 text-sm text-gray-600">{b.author}</td>

                    <td className="p-3">
                      <input
                        type="number"
                        defaultValue={b.stock}
                        className="w-20 p-1 border rounded text-sm"
                        onBlur={(e) =>
                          handleUpdateStock(b.id, Number(e.target.value))
                        }
                      />
                    </td>

                    <td className="p-3">
                      <button
                        onClick={() => handleDeleteBook(b.id)}
                        className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 transition"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </LayoutAdmin>
  );
}
