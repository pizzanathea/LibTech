"use client";

import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import LogoutPopup from "../components/logoutpopup";
import Navbar from "../components/navbar";

// NOTE: this page is intentionally client-only per request. It uses client session hook
// and calls server API endpoints (e.g. /api/user/me) created earlier for authorized data.
// =========================================================

// ---------- small reusable components ----------
function StatItem({ count, label, color = "text-gray-800" }) {
  return (
    <div className="flex flex-col items-center">
      <span className={`text-xl font-extrabold ${color}`}>{count}</span>
      <span className="text-xs text-gray-500">{label}</span>
    </div>
  );
}

function BookCard({
  book,
  isOverdue,
  isPending,
  isFavorite,
  showReturnButton = false,
}) {
  let bgColor = "bg-white border-gray-200";
  let textColor = "text-gray-400";
  let statusText = `Due: ${book.due ?? book.date ?? ""}`;

  if (isOverdue) {
    bgColor = "bg-red-50 border-red-200";
    textColor = "text-red-600";
    statusText = `TERLAMBAT: ${book.due}`;
  } else if (isPending) {
    bgColor = "bg-orange-50 border-orange-200";
    textColor = "text-orange-600";
    statusText = `Diajukan sejak: ${book.date}`;
  } else if (isFavorite) {
    bgColor = "bg-yellow-50 border-yellow-200";
    textColor = "text-yellow-600";
    statusText = "In Favorites 🌟";
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.25 }}
      whileHover={{ scale: 1.02 }}
      className={`${bgColor} rounded-xl shadow-sm p-4 border flex flex-col justify-between cursor-pointer`}
    >
      <div>
        <h3 className="font-bold text-lg text-gray-800 truncate">
          {book.title}
        </h3>
        <p className="text-gray-500 text-sm mt-1">{book.author}</p>
      </div>

      <div className="mt-4 flex justify-between items-center">
        <p className={`text-xs ${textColor}`}>{statusText}</p>
        {showReturnButton && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              alert(`Mengajukan pengembalian: ${book.title}`);
            }}
            className="bg-green-500 hover:bg-green-600 text-white text-xs font-semibold py-1 px-3 rounded-full"
          >
            Ajukan Kembali
          </button>
        )}
      </div>
    </motion.div>
  );
}

function HistoryTable({ historyBooks }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.25 }}
      className="overflow-x-auto mt-6"
    >
      <table className="min-w-full bg-white rounded-xl shadow-lg border border-gray-100">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="py-3 px-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
              Title
            </th>
            <th className="py-3 px-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider hidden sm:table-cell">
              Author
            </th>
            <th className="py-3 px-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
              Dipinjam
            </th>
            <th className="py-3 px-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
              Dikembalikan
            </th>
          </tr>
        </thead>
        <tbody>
          {historyBooks.map((book) => (
            <tr
              key={book.id}
              className="border-b last:border-b-0 hover:bg-blue-50/50 transition"
            >
              <td className="py-3 px-4 text-sm font-medium text-gray-800">
                {book.title}
              </td>
              <td className="py-3 px-4 text-sm text-gray-600 hidden sm:table-cell">
                {book.author}
              </td>
              <td className="py-3 px-4 text-sm text-gray-500">
                {book.borrowed}
              </td>
              <td className="py-3 px-4 text-sm text-green-600 font-medium">
                {book.returned}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </motion.div>
  );
}

function PenaltyCard({ totalPenalty }) {
  const formattedPenalty = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(totalPenalty);
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.25 }}
      className="bg-red-600 text-white rounded-xl p-6 shadow-xl flex justify-between items-center flex-wrap gap-4"
    >
      <div>
        <h3 className="text-xl font-bold mb-1">Your total fine</h3>
        <p className="text-4xl font-extrabold">{formattedPenalty}</p>
        <p className="text-sm text-red-200 mt-2">
          Pay the fine for the next loan immediately.
        </p>
      </div>
      <button
        onClick={() => alert("Membuka halaman pembayaran denda...")}
        className="bg-white text-red-600 font-bold py-2 px-6 rounded-lg hover:bg-red-100 transition shadow-md"
      >
       Pay now
      </button>
    </motion.div>
  );
}

// =========================================================
// MAIN PAGE
// =========================================================

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [showLogoutPopup, setShowLogoutPopup] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [activeTab, setActiveTab] = useState('borrowed');

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  // fetch the authenticated user record
  useEffect(() => {
    let mounted = true;
    async function loadUser() {
      try {
        setLoadingUser(true);
        const res = await fetch('/api/user/me', { credentials: 'include' });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || 'Failed');
        if (mounted) setUser(data.user);
      } catch (err) {
        console.error('fetch /api/user/me failed', err);
      } finally {
        if (mounted) setLoadingUser(false);
      }
    }

    if (status === 'authenticated') loadUser();
    return () => { mounted = false; };
  }, [status]);

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);
    try {
      await signOut({ redirect: false });
      router.push('/login');
    } catch (err) {
      console.error('Logout failed', err);
      setIsLoggingOut(false);
    }
  };

  // Fetch active borrows
  useEffect(() => {
    let mounted = true;
    async function loadActiveBorrows() {
      try {
        const res = await fetch('/api/borrow/active', { credentials: 'include' });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || 'Failed');
        if (mounted && data.active) {
          const formatted = data.active.map(b => ({
            id: b.id,
            title: b.title,
            author: b.author,
            due: b.due_date ? new Date(b.due_date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A'
          }));
          setBorrowedBooks(formatted);
        }
      } catch (err) {
        console.error('fetch /api/borrow/active failed', err);
      }
    }
    if (status === 'authenticated') loadActiveBorrows();
    return () => { mounted = false; };
  }, [status]);

  // Fetch pending requests
  useEffect(() => {
    let mounted = true;
    async function loadPendingRequests() {
      try {
        const res = await fetch('/api/borrow/requests', { credentials: 'include' });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || 'Failed');
        if (mounted && data.requests) {
          const pending = data.requests.filter(r => r.status === 'pending').map(r => ({
            id: r.id,
            title: r.title,
            author: r.author,
            date: r.created_at ? new Date(r.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A'
          }));
          setPendingBooks(pending);
        }
      } catch (err) {
        console.error('fetch /api/borrow/requests failed', err);
      }
    }
    if (status === 'authenticated') loadPendingRequests();
    return () => { mounted = false; };
  }, [status]);

  // Fetch borrow history
  useEffect(() => {
    let mounted = true;
    async function loadHistory() {
      try {
        const res = await fetch('/api/borrow/history', { credentials: 'include' });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || 'Failed');
        if (mounted && data.history) {
          const formatted = data.history.map(b => ({
            id: b.id,
            title: b.title,
            author: b.author,
            borrowed: b.borrowed_at ? new Date(b.borrowed_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }) : 'N/A',
            returned: b.returned_at ? new Date(b.returned_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }) : 'Belum'
          }));
          setHistoryBooks(formatted);
        }
      } catch (err) {
        console.error('fetch /api/borrow/history failed', err);
      }
    }
    if (status === 'authenticated') loadHistory();
    return () => { mounted = false; };
  }, [status]);

  // local UI lists, kept from the old client component (still mock data for now)
  const [borrowedBooks, setBorrowedBooks] = useState([
    { id: 1, title: 'Digital Design', author: 'John Doe', due: '25 Nov 2025' },
    { id: 2, title: 'Web Programming', author: 'Jane Smith', due: '28 Nov 2025' },
  ]);

  const [pendingBooks, setPendingBooks] = useState([
    { id: 3, title: 'Introduction to React', author: 'Mark Lee', date: '23 Nov 2025' },
  ]);

  const [historyBooks, setHistoryBooks] = useState([
    { id: 4, title: 'HTML & CSS', author: 'Tom Hardy', borrowed: '01 Nov', returned: '10 Nov' },
  ]);

  const [overdueBooks, setOverdueBooks] = useState([
    { id: 5, title: 'React Guide', author: 'Paul Kim', due: '10 Nov 2025' },
  ]);

  const [favoriteBooks, setFavoriteBooks] = useState([{ id: 6, title: 'Advanced Javascript', author: 'Brendan' }]);

  const tabs = [
    { id: 'borrowed', label: 'Dipinjam', count: borrowedBooks.length },
    { id: 'pending', label: 'Diajukan', count: pendingBooks.length, color: 'text-orange-500' },
    { id: 'history', label: 'Riwayat', count: historyBooks.length },
    { id: 'favorite', label: 'Favorite', count: favoriteBooks.length, color: 'text-blue-500' },
    { id: 'overdue', label: 'Terlambat', count: overdueBooks.length, color: 'text-red-500' },
    { id: 'penalty', label: 'Denda', count: user?.totalPenalty > 0 ? 1 : 0, color: 'text-red-600' },
  ];

  // user-side borrow request
  const handleRequestBorrow = async (bookId) => {
    try {
      const candidate = [ ...borrowedBooks, ...pendingBooks, ...historyBooks, ...overdueBooks, ...favoriteBooks ].find(b => b.id === bookId) || { id: bookId, title: 'Buku' };
      const res = await fetch('/api/borrow/request', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ bookId }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed');
      setPendingBooks(prev => [{ id: data.id || Date.now(), title: candidate.title, author: candidate.author, date: new Date().toLocaleDateString() }, ...prev]);
      alert('Permintaan peminjaman berhasil diajukan. Menunggu persetujuan.');
    } catch (err) {
      console.error(err);
      alert('Gagal mengajukan peminjaman: ' + (err.message || err));
    }
  };

  // Render a small loading state while fetching user
  if (status === 'loading' || loadingUser) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <>
      <Navbar onToggleLogoutPopup={setShowLogoutPopup} showProfileMenu={false} setShowProfileMenu={() => {}} />
      <div className="min-h-screen bg-[#F3F6FD] py-12 md:py-16 px-4 sm:px-6 pt-36">
        <div className="max-w-6xl mx-auto" id="about-section">
          <div className="bg-white rounded-2xl shadow-lg p-6 flex flex-col md:flex-row items-center md:items-start gap-6 border border-gray-100">
            <div className="w-28 h-28 shrink-0 rounded-full overflow-hidden border-4 border-blue-500/20 shadow-inner">
              <img src={user?.avatarUrl || '/default-avatar.png'} alt="profile" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 w-full text-center md:text-left">
              <div className="flex items-start justify-between mb-3 w-full">
                <h1 className="text-3xl font-bold text-gray-700">{user?.name || session?.user?.name}</h1>
              </div>

              <div className="flex gap-4 sm:gap-6 justify-center md:justify-start my-4 flex-wrap">
                <StatItem count={borrowedBooks.length} label="Dipinjam" />
                <StatItem count={pendingBooks.length} label="Diajukan" color="text-orange-500" />
                <StatItem count={overdueBooks.length} label="Terlambat" color="text-red-500" />
                <StatItem count={favoriteBooks.length} label="Favorite" color="text-blue-500" />
                <StatItem count={historyBooks.length} label="Riwayat" />
              </div>

              <p className="text-sm text-gray-600 mt-2">{user?.bio || session?.user?.bio || '-'}<br /><span className="font-medium text-gray-500">Email:</span> {user?.email || session?.user?.email}</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex justify-start gap-3 sm:gap-5 mt-10 border-b border-gray-300 overflow-x-auto whitespace-nowrap pb-1">
            {tabs.map((tab) => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`pb-3 text-sm sm:text-base font-semibold transition relative group shrink-0 ${activeTab === tab.id ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-600 hover:text-gray-800'} ${tab.id === 'penalty' && tab.count === 0 ? 'text-gray-400' : ''}`}>
                {tab.label} <span className={`ml-1 text-xs font-bold ${tab.color || 'text-gray-500'}`}>({tab.count})</span>
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="mt-8">
            {/* Dipinjam - Active Borrows */}
            {activeTab === 'borrowed' && (
              <div>
                <h2 className="text-xl font-semibold mb-4">Buku yang Sedang Dipinjam</h2>
                {borrowedBooks.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">Anda tidak memiliki buku yang dipinjam saat ini.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {borrowedBooks.map(b => (
                      <BookCard key={b.id} book={b} isPending={false} isOverdue={false} showReturnButton={true} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Diajukan - Pending Requests */}
            {activeTab === 'pending' && (
              <div>
                <h2 className="text-xl font-semibold mb-4">Permintaan Peminjaman Ditunda</h2>
                {pendingBooks.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">Anda tidak memiliki permintaan peminjaman yang ditunda.</p>
                ) : (
                  <div className="space-y-4">
                    {pendingBooks.map(b => (
                      <motion.div key={b.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-lg p-4 border border-orange-200 flex justify-between items-center hover:shadow-md transition">
                        <div>
                          <h3 className="font-bold text-gray-800">{b.title}</h3>
                          <p className="text-sm text-gray-600">{b.author}</p>
                          <p className="text-xs text-orange-600 mt-2">Diajukan: {b.date}</p>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => setPendingBooks(pb => pb.filter(x => x.id !== b.id))} className="bg-red-500 hover:bg-red-600 text-white text-xs font-semibold py-1 px-3 rounded transition">Batalkan</button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Riwayat - History */}
            {activeTab === 'history' && (
              <div>
                <h2 className="text-xl font-semibold mb-4">Riwayat Peminjaman</h2>
                {historyBooks.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">Anda tidak memiliki riwayat peminjaman.</p>
                ) : (
                  <HistoryTable historyBooks={historyBooks} />
                )}
              </div>
            )}

            {/* Favorite */}
            {activeTab === 'favorite' && (
              <div>
                <h2 className="text-xl font-semibold mb-4">Buku Favorit</h2>
                {favoriteBooks.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">Anda tidak memiliki buku favorit.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {favoriteBooks.map(b => (
                      <div key={b.id} className="bg-white rounded-xl p-4 border border-yellow-200 hover:shadow-md transition">
                        <h3 className="font-bold text-lg text-gray-800">{b.title}</h3>
                        <p className="text-sm text-gray-600">{b.author}</p>
                        <button onClick={() => handleRequestBorrow(b.id)} className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded text-sm font-semibold transition">Pinjam</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Terlambat - Overdue */}
            {activeTab === 'overdue' && (
              <div>
                <h2 className="text-xl font-semibold mb-4">Buku Terlambat</h2>
                {overdueBooks.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">Tidak ada buku yang terlambat. Bagus!</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {overdueBooks.map(b => (
                      <BookCard key={b.id} book={b} isOverdue={true} showReturnButton={true} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Denda - Penalty */}
            {activeTab === 'penalty' && (
              <div>
                <h2 className="text-xl font-semibold mb-4">Denda</h2>
                {user?.totalPenalty && user.totalPenalty > 0 ? (
                  <PenaltyCard totalPenalty={user.totalPenalty} />
                ) : (
                  <p className="text-gray-500 text-center py-8">Tidak ada denda untuk Anda. Selamat!</p>
                )}
              </div>
            )}
          </div>
        </div>

        <LogoutPopup isVisible={showLogoutPopup} isLoggingOut={isLoggingOut} onCancel={() => setShowLogoutPopup(false)} onConfirm={handleConfirmLogout} />
      </div>
    </>
  );
}
