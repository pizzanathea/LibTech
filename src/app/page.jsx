"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "./components/navbar";
import Link from "next/link";

const ALL_BOOKS = [
  { id: 1, title: "Modern UI/UX Design", author: "Jane Doe" },
  { id: 2, title: "Advanced JavaScript Introduction", author: "John Smith" },
  { id: 3, title: "Basic Network Engineering", author: "Ali Khan" },
  { id: 4, title: "MySQL Database", author: "Bambang Wijaya" },
  { id: 5, title: "Quick Guide to NextJS", author: "Raditya Dharma" },
  { id: 6, title: "Computer Architecture", author: "Purnomo Sidik" },
  {
    id: 7,
    title: "History of the Industrial Revolution",
    author: "Prof. Agung",
  },
  {
    id: 8,
    title: "Building Mobile Apps with React Native",
    author: "Andi Saputra",
  },
  { id: 9, title: "HTML and CSS Fundamentals", author: "Budi Santoso" },
  { id: 10, title: "Cybersecurity Basics", author: "Citra Dewi" },
];

const MOCK_RECENT_SEARCHES = ["NextJS", "React Native", "UI/UX Design"];
const mockUserData = {
  avatarUrl: "https://i.pravatar.cc/150?img=12",
};

export default function Homepage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [recentSearches, setRecentSearches] = useState(MOCK_RECENT_SEARCHES);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      if (!e.target.closest(".profile-menu-container")) {
        setShowProfileMenu(false);
      }
      if (
        isMenuOpen &&
        !e.target.closest(".mobile-menu-btn") &&
        !e.target.closest(".mobile-dropdown-content")
      ) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, [isMenuOpen]);

  useEffect(() => {
    if (search.length > 2) {
      const filtered = ALL_BOOKS.filter((book) => {
        const term = search.toLowerCase();
        return (
          book.title.toLowerCase().includes(term) ||
          book.author.toLowerCase().includes(term)
        );
      }).slice(0, 8);

      setSearchResults(filtered);
      setShowDropdown(true);
    } else {
      setSearchResults([]);
    }
  }, [search]);

  useEffect(() => {
    const handler = (e) => {
      if (!e.target.closest(".search-container")) {
        if (
          document.activeElement !==
          document.querySelector(".search-container input")
        ) {
          setShowDropdown(false);
        }
      }
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, []);

  const handleSearchFocus = () => {
    if (recentSearches.length > 0 || search.length > 0) {
      setShowDropdown(true);
    }
    setShowProfileMenu(false);
  };

  const handleNavigationClick = () => {
    setIsMenuOpen(false);
    setShowProfileMenu(false);
    setShowDropdown(false);
  };

  return (
    <>
      <Navbar
        search={search}
        setSearch={setSearch}
        searchResults={searchResults}
        recentSearches={recentSearches}
        showDropdown={showDropdown}
        setShowDropdown={setShowDropdown}
        showProfileMenu={showProfileMenu}
        setShowProfileMenu={setShowProfileMenu}
        isMenuOpen={isMenuOpen}
        setIsMenuOpen={setIsMenuOpen}
        mockUserData={mockUserData}
        handleNavigationClick={handleNavigationClick}
        handleSearchFocus={handleSearchFocus}
        setRecentSearches={setRecentSearches}
      />

      <main className="min-h-screen bg-[#F3F6FD] scroll-smooth">
        {/* =============== HERO SECTION =============== */}
        <header id="home" className="pt-32 pb-20 px-6">
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-14 items-center">
            <div className="space-y-6">
              <h2 className="text-5xl font-bold text-[#1E293B] leading-tight">
                Digital Library
                <span className="text-[#2563EB] block">
                  Easier and more modern.
                </span>
              </h2>

              <p className="text-gray-600 text-lg max-w-md">
                LibTech helps you manage your book collection, search for
                references, and read faster through an elegant and comfortable
                display.
              </p>
            </div>

            <div className="relative">
              <div className="absolute -z-10 left-1/2 -top-10 -translate-x-1/2 w-[380px] h-[380px] bg-[#2563EB]/20 blur-[130px] rounded-full"></div>
            </div>
          </div>
        </header>

        {/* ABOUT SECTION */}
        <section id="about" className="min-h-screen bg-[#F3F6FD] pt-35 pb-20">
          {/* HEADER */}
          <section className="max-w-6xl mx-auto px-6 text-center">
            <motion.h1
              initial={{ opacity: 0, y: -20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-4xl md:text-5xl font-bold text-[#1E293B]"
            >
              About <span className="text-[#2563EB]">LibTech</span>
            </motion.h1>

            <p className="text-gray-600 mt- text-lg max-w-2xl mx-auto">
              LibTech is a modern digital library platform for vocational high school students at
              Taruna Bhakti Depok.
            </p>
          </section>

          {/* MISSION */}
          <section className="max-w-6xl mx-auto px-6 mt-20">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, x: -40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="space-y-6"
              >
                <h2 className="text-3xl font-bold text-[#1E293B]">Our Mission</h2>

                <p className="text-gray-600 leading-relaxed">
                  Improve student literacy by providing
                  quick access to thousands of digital and physical books through a
                  modern interface.
                </p>

                <p className="text-gray-600 leading-relaxed">
                  LibTech bridges the gap between conventional libraries and
                  the digital age.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="relative"
              >
                <div className="absolute left-1/2 -top-10 -translate-x-1/2 w-[350px] h-[350px] bg-[#2563EB]/20 blur-[120px] rounded-full -z-10"></div>
              </motion.div>
            </div>
          </section>

          {/* CORE VALUES */}
          <section className="max-w-6xl mx-auto px-6 mt-24">
            <h2 className="text-3xl font-bold text-[#1E293B] text-center">
              Our Core Values
            </h2>
            <p className="text-gray-600 text-center mt-2 mb-12">
              Key values in building the best digital library platform.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                {
                  title: "Accessible",
                  desc: "Access the library anytime, anywhere.",
                },
                {
                  title: "Modern UI",
                  desc: "Clean, elegant, and easy to use.",
                },
                {
                  title: "Efficient",
                  desc: "Find books faster with smart search.",
                },
                {
                  title: "Reliable",
                  desc: "Data is secure, stable, and ready to use.",
                },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white border border-gray-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition"
                >
                  <h3 className="text-xl font-semibold text-[#2563EB]">
                    {item.title}
                  </h3>
                  <p className="text-gray-600 mt-2 text-sm leading-relaxed">
                    {item.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </section>

          {/* CTA */}
          <section className="max-w-5xl mx-auto px-6 mt-32 text-center">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-3xl font-bold text-[#1E293B]"
            >
              Grow Your Knowledge With{" "}
              <span className="text-[#2563EB]">LibTech</span>
            </motion.h2>

            <p className="text-gray-600 mt-3 max-w-xl mx-auto">
              Let's improve literacy culture together with modern technology.
            </p>
          </section>
        </section>

        {/* FOOTER */}
        <footer className="bg-[#2563EB] text-gray-300 mt-20 py-12">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-10">
            <div>
              <h2 className="text-2xl font-bold text-white">LibTech</h2>
              <p className="mt-4 text-white text-sm leading-relaxed max-w-xs">
                A modern digital library platform that helps Taruna Bhakti
                Vocational School students.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-white mb-4">
                Quick Links
              </h3>
              <ul className="space-y-2 text-white">
                <li>
                  <a href="#home" className="hover:text-white transition">
                    Home
                  </a>
                </li>
                <li>
                  <Link href="/catalog" className="hover:text-white transition">
                    Catalog
                  </Link>
                </li>
                <li>
                  <a href="#about" className="hover:text-white transition">
                    About
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-white transition">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-white mb-4">
                Contact
              </h3>
              <ul className="space-y-2 text-white text-sm">
                <li>SMK Taruna Bhakti Depok</li>
                <li>support@libtech.id</li>
                <li>@Starbhak.official</li>
                <li>Mon–Sat: 07.00–15.30</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-700 mt-10 pt-5 text-center text-white text-sm">
            © {new Date().getFullYear()} LibTech — Digital Library. All rights
            reserved.
          </div>
        </footer>
      </main>
    </>
  );
}
