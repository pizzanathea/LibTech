"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import Navbar from "../../components/navbar";
import { useSession } from "next-auth/react";

export default function BookDetailPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { id } = useParams();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [borrowing, setBorrowing] = useState(false);

  // Redirect jika user belum login
  useEffect(() => {
    if (status === "loading") return;
    if (!session) router.push("/login");
  }, [session, status, router]);

  // Try to get book from route state/sessionStorage first; fetch only if not available
  useEffect(() => {
    if (!id) return;

    let passedBook = null;
    try {
      passedBook = window.history.state?.book;
      console.log('[detail] history.state.book', passedBook);
    } catch (e) {
      console.warn('[detail] history.state read failed', e);
    }

    if (!passedBook) {
      try {
        const stored = sessionStorage.getItem(`catalog_book_${id}`);
        console.log('[detail] sessionStorage raw', `catalog_book_${id}`, stored);
        if (stored) {
          passedBook = JSON.parse(stored);
          // remove stored item to avoid stale reuse on future navigations
          try { sessionStorage.removeItem(`catalog_book_${id}`); } catch (e) { /* ignore */ }
          console.log('[detail] parsed passedBook from sessionStorage', passedBook);
        }
      } catch (e) {
        console.warn('[detail] sessionStorage parse error', e);
      }
    }

    if (passedBook && Number(passedBook.id) === Number(id)) {
      console.log('[detail] using passedBook, skipping fetch');
      setBook(passedBook);
      setLoading(false);
      return;
    }

    // Otherwise, fetch book from API
    const fetchBook = async () => {
      try {
        const res = await fetch(`/api/books/${id}`);
        if (!res.ok) {
          const txt = await res.text().catch(() => null);
          console.error('[detail] fetch /api/books failed', res.status, txt);
          // If API returned 404, try to recover from sessionStorage (fallback)
          if (res.status === 404) {
            try {
              const stored = sessionStorage.getItem(`catalog_book_${id}`);
              console.log('[detail] fallback sessionStorage raw', stored);
              if (stored) {
                const parsed = JSON.parse(stored);
                if (parsed && Number(parsed.id) === Number(id)) {
                  console.log('[detail] using fallback stored book after 404');
                  setBook(parsed);
                  setLoading(false);
                  return;
                }
              }
            } catch (e) {
              console.warn('[detail] fallback sessionStorage error', e);
            }
          }
          throw new Error(`Failed to fetch book: ${res.status}`);
        }
        const data = await res.json();
        setBook(data);
      } catch (err) {
        console.error('[detail] fetch error', err);
        setError(err.message || String(err));
      } finally {
        setLoading(false);
      }
    };

    fetchBook();
  }, [id]);

  // Borrow book
  const handleBorrow = async () => {
    if (!book || book.stock <= 0) {
      alert("Sorry, this book is out of stock.");
      return;
    }
    try {
      setBorrowing(true);
      const res = await fetch("/api/borrow/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookId: book.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to borrow book");
      alert("Book borrowed successfully! Waiting for approval.");
    } catch (err) {
      alert(err.message);
    } finally {
      setBorrowing(false);
    }
  };

  if (status === "loading" || loading) return <p className="p-8">Loading...</p>;
  if (!session) return null;
  if (error) return <p className="p-8 text-red-500 text-center">{error}</p>;
  if (!book) return <p className="p-8 text-gray-500 text-center">Book not found.</p>;

  return (
    <>
      <Navbar user={session.user} />

      <main className="min-h-screen bg-[#F3F6FD] scroll-smooth">
        <div className="max-w-7xl mx-auto px-6 pt-32 pb-16">
          <Link href="/catalog" className="text-blue-600 hover:underline mb-6 inline-block">
            ← Back to Catalog
          </Link>

          <div className="bg-white p-6 rounded-xl shadow-lg flex flex-col md:flex-row gap-6">
            {/* Cover */}
            <div className="w-full md:w-1/3">
              <img
                src={book.cover || "https://via.placeholder.com/150x200?text=No+Cover"}
                alt={book.title}
                className="w-full h-auto rounded-lg object-cover"
              />
            </div>

            {/* Info */}
            <div className="w-full md:w-2/3">
              <h1 className="text-4xl font-bold text-[#1E293B] mb-2">{book.title}</h1>
              <p className="text-sm text-gray-500 mb-2">By {book.author}</p>
              <span className="inline-block px-2 py-1 text-xs font-medium text-blue-700 bg-blue-100 rounded-full mb-4">
                {book.category || "Uncategorized"}
              </span>

              {book.publisher && <p className="text-gray-600 mb-1"><strong>Publisher:</strong> {book.publisher}</p>}
              {book.year && <p className="text-gray-600 mb-1"><strong>Year:</strong> {book.year}</p>}
              {book.stock !== undefined && <p className="text-gray-600 mb-4"><strong>Stock:</strong> {book.stock}</p>}
              {book.description && <p className="text-gray-700 leading-relaxed">{book.description}</p>}

              <button
                onClick={handleBorrow}
                disabled={borrowing || !book || book.stock <= 0}
                className={`mt-6 px-6 py-2 text-white rounded-lg transition
                  ${borrowing || !book || book.stock <= 0
                    ? "bg-blue-400 cursor-not-allowed"
                    : "bg-[#2563EB] hover:bg-blue-600"}`}
              >
                {borrowing ? "Borrowing..." : book.stock <= 0 ? "Out of stock" : "Borrow this book"}
              </button>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
