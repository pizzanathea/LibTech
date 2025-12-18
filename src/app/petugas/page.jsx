"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BookOpen, Clock, AlertCircle, ClipboardCheck } from "lucide-react";
import LayoutPetugas from "../components/layoutPetugas";

// DATA SUMMARY
const summary = [
  { title: "Buku Dipinjam", value: 58, icon: Clock },
  { title: "Buku Terlambat", value: 12, icon: AlertCircle },
  { title: "Menunggu Validasi", value: 7, icon: ClipboardCheck },
  { title: "Total Buku", value: 320, icon: BookOpen },
];

export default function DashboardPetugas() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  // CEK LOGIN + ROLE PETUGAS
  useEffect(() => {
    if (status === "loading") return;

    if (!session) {
      router.push("/login");
      return;
    }

    if (session.user.role !== "petugas") {
      router.push("/login");
    }
  }, [session, status, router]);

  // FETCH ACTIVITY DATA
  useEffect(() => {
    const fetchActivity = async () => {
      try {
        const res = await fetch("/api/borrow/activity", {
          credentials: "include",
        });
        
        if (!res.ok) {
          const errorData = await res.json();
          console.error("API Error:", res.status, errorData);
          throw new Error(`API Error ${res.status}: ${errorData.error}`);
        }
        
        const data = await res.json();
        setActivity(data.activity || []);
      } catch (err) {
        console.error("Fetch activity error:", err);
        setActivity([]);
      } finally {
        setLoading(false);
      }
    };
    
    if (session) {
      fetchActivity();
    }
  }, [session]);

  if (status === "loading" || !session) {
    return <p className="p-5">Loading...</p>;
  }

  return (
    <LayoutPetugas>
      <div className="w-full">

        {/* BANNER */}
        <div className="bg-linear-to-r from-blue-500 to-blue-600 text-white p-6 rounded-2xl shadow-lg mb-10">
          <h2 className="text-2xl font-semibold">
            Halo, {session?.user?.name || "Petugas"} 
          </h2>
          <p className="text-sm opacity-80 mt-1">
            Selamat datang di dashboard petugas perpustakaan.
          </p>
        </div>

        {/* SUMMARY KOTAK */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {summary.map((item, i) => (
            <div
              key={i}
              className="p-6 bg-white rounded-2xl shadow-md border border-gray-100 hover:shadow-xl transition cursor-pointer"
            >
              <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                <item.icon size={30} />
              </div>
              <h2 className="text-sm text-gray-500 mt-4">{item.title}</h2>
              <p className="text-3xl font-bold mt-1">{item.value}</p>
            </div>
          ))}
        </div>

        {/* TABEL */}
        <h2 className="text-xl font-bold mb-4">Aktivitas Terbaru</h2>

        <div className="overflow-auto bg-white rounded-2xl shadow-md border border-gray-100">
          <table className="w-full min-w-[600px] text-left border-collapse">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="p-4 font-semibold">Nama</th>
                <th className="p-4 font-semibold">Judul Buku</th>
                <th className="p-4 font-semibold">Tanggal</th>
                <th className="p-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4" className="p-4 text-center text-gray-500">
                    Loading...
                  </td>
                </tr>
              ) : activity.length === 0 ? (
                <tr>
                  <td colSpan="4" className="p-4 text-center text-gray-500">
                    Tidak ada aktivitas
                  </td>
                </tr>
              ) : (
                activity.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b last:border-none hover:bg-gray-50 transition"
                  >
                    <td className="p-4">{item.name}</td>
                    <td className="p-4">{item.book}</td>
                    <td className="p-4">{new Date(item.date).toLocaleDateString()}</td>
                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-lg text-sm font-semibold 
                          ${
                            item.displayStatus === "Dipinjam"
                              ? "bg-blue-100 text-blue-700"
                              : item.displayStatus === "Dikembalikan"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                      >
                        {item.displayStatus}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>
    </LayoutPetugas>
  );
}
