'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import LayoutPetugas from '../../components/layoutPetugas';


export default function ValidasiPengembalian() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [validating, setValidating] = useState({});

    // Redirect if not authenticated or not petugas/admin
    useEffect(() => {
      if (status === "unauthenticated") {
        router.push("/login");
      } else if (status === "authenticated" && session?.user?.role !== "petugas" && session?.user?.role !== "admin") {
        router.push("/");
      }
    }, [status, session, router]);

    // Fetch pending returns
    useEffect(() => {
      let mounted = true;
      async function fetchPendingReturns() {
        try {
          setLoading(true);
          const res = await fetch("/api/borrow/pending-returns", { credentials: "include" });
          const apiData = await res.json();
          if (!res.ok) throw new Error(apiData?.error || "Failed to fetch");
          if (mounted) {
            const formatted = (apiData.pendingReturns || []).map(item => ({
              id: item.id,
              bookId: item.book_id,
              userId: item.user_id,
              bookTitle: item.book_title,
              bookAuthor: item.book_author,
              userName: item.user_name,
              userEmail: item.user_email,
              borrowedAt: item.borrowed_at ? new Date(item.borrowed_at).toLocaleDateString('id-ID') : '-',
              dueDate: item.due_date ? new Date(item.due_date).toLocaleDateString('id-ID') : '-',
              returnStatus: item.return_status
            }));
            setData(formatted);
          }
        } catch (err) {
          console.error("fetch pending-returns failed", err);
          alert("Gagal mengambil data: " + (err.message || err));
        } finally {
          if (mounted) setLoading(false);
        }
      }

      if (status === "authenticated") {
        fetchPendingReturns();
      }
      return () => { mounted = false; };
    }, [status]);

    const handleValidate = async (borrowId) => {
      if (!confirm("Validasi pengembalian buku ini?")) return;

      setValidating(v => ({ ...v, [borrowId]: true }));
      try {
        const res = await fetch("/api/borrow/pending-returns", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ borrowId })
        });
        const result = await res.json();
        if (!res.ok) throw new Error(result?.error || "Failed to validate");

        // Remove from list
        setData(prev => prev.filter(item => item.id !== borrowId));
        alert("Pengembalian buku berhasil divalidasi!");
      } catch (err) {
        console.error(err);
        alert("Gagal memvalidasi: " + (err.message || err));
      } finally {
        setValidating(v => ({ ...v, [borrowId]: false }));
      }
    };

    if (status === "loading" || loading) {
      return <LayoutPetugas><div className="text-center">Loading...</div></LayoutPetugas>;
    }

    return (
      <LayoutPetugas>
                <div className="bg-linear-to-r from-blue-500 to-blue-600 text-white p-6 rounded-2xl shadow-lg mb-10">
          <h2 className="text-2xl font-semibold">
            Halo, {session?.user?.nama || "Petugas"}
          </h2>
          <p className="text-sm opacity-80 mt-1">
            Selamat datang di dashboard petugas perpustakaan.
          </p>
        </div>
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">Validasi Pengembalian Buku</h1>
            
            {data.length === 0 ? (
              <div className="bg-white rounded-lg shadow p-6 text-center text-gray-600">
                Tidak ada buku yang menunggu validasi pengembalian.
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gray-100 border-b">
                        <tr>
                            <th className="px-4 py-3 text-left text-sm font-semibold">Peminjam</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold">Buku</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold">Dipinjam</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold">Jatuh Tempo</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold">Status</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold">Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.map((item) => (
                            <tr key={item.id} className="border-t hover:bg-gray-50 transition">
                                <td className="px-4 py-3 text-sm">
                                  <div>
                                    <div className="font-medium text-gray-800">{item.userName}</div>
                                    <div className="text-xs text-gray-600">{item.userEmail}</div>
                                  </div>
                                </td>
                                <td className="px-4 py-3 text-sm">
                                  <div>
                                    <div className="font-medium text-gray-800">{item.bookTitle}</div>
                                    <div className="text-xs text-gray-600">{item.bookAuthor}</div>
                                  </div>
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-600">{item.borrowedAt}</td>
                                <td className="px-4 py-3 text-sm">
                                  <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                    item.returnStatus === 'overdue' 
                                      ? 'bg-red-100 text-red-700' 
                                      : 'bg-green-100 text-green-700'
                                  }`}>
                                    {item.dueDate}
                                    {item.returnStatus === 'overdue' && ' (TERLAMBAT)'}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-sm">
                                  <span className="px-2 py-1 rounded text-xs font-semibold bg-blue-100 text-blue-700">
                                    Siap Dikembalikan
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-sm">
                                    <button 
                                      onClick={() => handleValidate(item.id)}
                                      disabled={validating[item.id]}
                                      className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-3 py-2 rounded text-xs font-semibold transition"
                                    >
                                      {validating[item.id] ? 'Validasi...' : 'Validasi'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
              </div>
            )}
        </div>
      </LayoutPetugas>
    );
}