"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "../components/navbar";
import { useSession } from "next-auth/react";

export default function CatalogPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  // --- Redirect jika user belum login ---
  useEffect(() => {
    if (status === "loading") return;
    if (!session) window.location.href = "/login"; // atau router.push("/login") jika pakai useRouter
  }, [session, status]);

  // --- Fetch semua buku dari API ---
  useEffect(() => {
    if (!session) return;
    const fetchBooks = async () => {
      try {
        const res = await fetch("/api/books");
        if (!res.ok) throw new Error("Failed to fetch books");
        const data = await res.json();
        setBooks(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchBooks();
  }, [session]);

  // --- Search filter ---
  useEffect(() => {
    if (search.length > 2) {
      const term = search.toLowerCase();
      const filtered = books.filter(
        (b) => b.title.toLowerCase().includes(term) || b.author.toLowerCase().includes(term)
      ).slice(0, 8);
      setSearchResults(filtered);
      setShowDropdown(true);
    } else {
      setSearchResults([]);
    }
  }, [search, books]);

  if (status === "loading" || loading) return <p className="p-8">Loading...</p>;
  if (!session) return null; // sedang redirect

  const categories = ["All", ...new Set(books.map((b) => b.category || "Uncategorized"))];
  const filteredBooks = books.filter(
    (b) => selectedCategory === "All" || (b.category || "Uncategorized") === selectedCategory
  );

  return (
    <>
      <Navbar
        search={search}
        setSearch={setSearch}
        searchResults={searchResults}
        showDropdown={showDropdown}
        setShowDropdown={setShowDropdown}
        showProfileMenu={showProfileMenu}
        setShowProfileMenu={setShowProfileMenu}
        user={session.user}
        handleSearchFocus={() => setShowDropdown(true)}
      />

      <main className="min-h-screen bg-[#F3F6FD] scroll-smooth">
        <div className="max-w-7xl mx-auto px-6 pt-32 pb-16">
          <h1 className="text-4xl font-bold text-[#1E293B] mb-8">
            Our <span className="text-[#2563EB]">Catalog</span>
          </h1>

          {/* CATEGORY FILTER */}
          <div className="flex gap-3 mb-10 overflow-x-auto pb-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium ${
                  selectedCategory === cat
                    ? "bg-[#2563EB] text-white shadow-md"
                    : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-100"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* LIST BUKU */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {filteredBooks.map((book) => (
              <button
                key={book.id}
                onClick={() => {
                  // Save book to sessionStorage so detail page can reuse it (avoids refetch)
                  try {
                    sessionStorage.setItem(`catalog_book_${book.id}`, JSON.stringify(book));
                    console.log('[catalog] stored book in sessionStorage', `catalog_book_${book.id}`, book);
                  } catch (e) {
                    console.warn('[catalog] sessionStorage unavailable', e);
                  }
                  router.push(`/catalog/${book.id}`);
                }}
                className="bg-white p-4 rounded-xl shadow-lg hover:shadow-xl transition duration-300 transform hover:-translate-y-1 text-left cursor-pointer border-0"
              >
                <div className="w-full h-40 bg-gray-200 rounded-lg overflow-hidden mb-3">
                  <img
                    src={book.cover || "https://via.placeholder.com/150x200?text=No+Cover"}
                    alt={book.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3 className="text-base font-semibold text-[#1E293B] truncate">
                  {book.title}
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  By {book.author}
                </p>
                <span className="inline-block mt-2 px-2 py-0.5 text-xs font-medium text-blue-700 bg-blue-100 rounded-full">
                  {book.category || "Uncategorized"}
                </span>
              </button>
            ))}
          </div>

          {filteredBooks.length === 0 && (
            <p className="text-gray-500 text-center mt-8">
              No books found in this category.
            </p>
          )}
        </div>
      </main>
    </>
  );
}
