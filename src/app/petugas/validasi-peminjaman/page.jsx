"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ClipboardCheck } from "lucide-react";
import LayoutPetugas from "../../components/layoutPetugas";

export default function ValidateLoansPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Redirect jika belum login atau bukan petugas
  useEffect(() => {
    if (status === "loading") return;
    if (!session || session.user.role !== "petugas") router.push("/login");
  }, [session, status, router]);

  // Fetch pinjaman pending
  useEffect(() => {
    const fetchLoans = async () => {
      try {
        const res = await fetch("/api/borrow/pending");
        if (!res.ok) throw new Error("Failed to fetch loans");
        const data = await res.json();
        setLoans(data.pending || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchLoans();
  }, []);

  const handleApprove = async (requestId) => {
    try {
      const res = await fetch("/api/borrow/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to approve");
      setLoans(loans.filter((loan) => loan.id !== requestId));
    } catch (err) {
      alert(err.message);
    }
  };

  const handleReject = async (requestId) => {
    try {
      const res = await fetch("/api/borrow/reject", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to reject");
      setLoans(loans.filter((loan) => loan.id !== requestId));
    } catch (err) {
      alert(err.message);
    }
  };

  if (status === "loading" || loading) return <p className="p-8">Loading...</p>;
  if (!session) return null;
  if (error) return <p className="p-8 text-red-500">{error}</p>;

  return (
    <LayoutPetugas>
      <div className="w-full">
        {/* Banner */}
        <div className="bg-linear-to-r from-blue-500 to-blue-600 text-white p-6 rounded-2xl shadow-lg mb-10">
          <h2 className="text-2xl font-semibold">
            Halo, {session?.user?.nama || "Petugas"}
          </h2>
          <p className="text-sm opacity-80 mt-1">
            Selamat datang di dashboard petugas perpustakaan.
          </p>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <div className="p-6 bg-white rounded-2xl shadow-md border border-gray-100">
            <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-blue-100 text-blue-600">
              <ClipboardCheck size={30} />
            </div>
            <h2 className="text-sm text-gray-500 mt-4">Menunggu Validasi</h2>
            <p className="text-3xl font-bold mt-1">{loans.length}</p>
          </div>
        </div>

        {/* Tabel pinjaman */}
        <h2 className="text-xl font-bold mb-4">Daftar Pinjaman Pending</h2>
        <div className="overflow-auto bg-white rounded-2xl shadow-md border border-gray-100">
          <table className="w-full min-w-[600px] text-left border-collapse">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="p-4 font-semibold">User</th>
                <th className="p-4 font-semibold">Judul Buku</th>
                <th className="p-4 font-semibold">Tanggal</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loans.map((loan) => (
                <tr
                  key={loan.id}
                  className="border-b last:border-none hover:bg-gray-50 transition"
                >
                  <td className="p-4">{loan.userName}</td>
                  <td className="p-4">{loan.bookTitle}</td>
                  <td className="p-4">{new Date(loan.date).toLocaleDateString()}</td>
                  <td className="p-4">
                    <span className="px-3 py-1 rounded-lg text-sm font-semibold bg-yellow-100 text-yellow-700">
                      {loan.status}
                    </span>
                  </td>
                  <td className="p-4 flex gap-2">
                    <button
                      onClick={() => handleApprove(loan.id)}
                      className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleReject(loan.id)}
                      className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition"
                    >
                      Reject
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </LayoutPetugas>
  );
}
