"use client";

import { useState } from "react";
import Link from "next/link";
import { User, Settings, LogOut, X, Menu, Search } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const [search, setSearch] = useState("");
  const [searchResults] = useState([]); // mock
  const [showDropdown, setShowDropdown] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showLogoutPopup, setShowLogoutPopup] = useState(false);

  const handleSearchFocus = () => setShowDropdown(true);
  const handleNavigationClick = () => setShowDropdown(false);

  const router = useRouter();

  const handleConfirmLogout = async () => {
    try {
      await signOut({ redirect: false });
      router.push('/login');
    } catch (err) {
      console.error('Failed to sign out', err);
    }
  };

  return (
    <>
      <nav
        className={`
          fixed top-0 left-0 w-full z-50
          backdrop-blur-xl bg-white/20 border-b border-white/30
          shadow-[0_2px_10px_rgba(0,0,0,0.05)]
          transition-all
          ${showLogoutPopup ? "blur-sm pointer-events-none" : ""}
        `}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-8 py-4 relative">

          {/* LOGO */}
          <Link
            href="/"
            className="text-2xl font-bold tracking-tight text-[#475569]"
            onClick={handleNavigationClick}
          >
            Lib<span className="text-[#2563EB]">Tech</span>
          </Link>

          {/* MENU DESKTOP */}
          <ul
            className="
            hidden md:flex gap-10 text-[15px] text-gray-600
            absolute left-1/2 -translate-x-1/2
          "
          >
            <li><Link href="/" className="hover:text-[#2563EB]">Home</Link></li>
            <li><Link href="/catalog" className="hover:text-[#2563EB]">Catalog</Link></li>
            <li><Link href="#about" className="hover:text-[#2563EB] scroll={false}">About</Link></li>
          </ul>

          {/* RIGHT SIDE */}
          <div className="flex items-center gap-4">

            {/* SEARCH DESKTOP */}
            <div className="relative hidden lg:block">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none"
              />

              <input
                type="text"
                placeholder="Search book..."
                onFocus={handleSearchFocus}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-60 px-4 py-2 pl-10 rounded-full bg-blue-50/70 border text-sm text-gray-700 placeholder-gray-500"
              />

              {/* DROPDOWN */}
              <AnimatePresence>
                {showDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="absolute mt-2 w-full bg-white shadow-lg rounded-xl border p-2 z-50"
                  >
                    {/* NO RESULT */}
                    {search.length > 2 && searchResults.length === 0 && (
                      <p className="text-xs text-center text-gray-500 py-1">
                        No results found.
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* PROFILE MENU */}
            <div className="relative">
              <button
                onClick={() => setShowProfileMenu((prev) => !prev)}
                className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-blue-50"
              >
                <Menu className="w-6 h-6 text-gray-600" />
              </button>

              <AnimatePresence>
                {showProfileMenu && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: -10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -10 }}
                    className="absolute right-0 mt-3 w-40 bg-white shadow-xl rounded-xl border p-2 z-50"
                  >
                    <Link href="/profile" className="p-2 block hover:bg-blue-50 text-sm text-gray-700">
                      <User className="w-4 h-4 inline mr-2" /> My Profile
                    </Link>

                    <Link href="/settings" className="p-2 block hover:bg-blue-50 text-sm text-gray-700">
                      <Settings className="w-4 h-4 inline mr-2" /> Settings
                    </Link>

                    <hr className="my-2" />

                    <button
                      className="p-2 w-full text-left text-red-600 hover:bg-red-50 text-sm"
                      onClick={() => {
                        setShowProfileMenu(false);
                        setShowLogoutPopup(true);
                      }}
                    >
                      <LogOut className="w-4 h-4 inline mr-2" /> Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* MOBILE MENU BTN */}
            <button
              className="md:hidden p-2 text-gray-600"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </nav>

      {/* POPUP LOGOUT */}
      <AnimatePresence>
        {showLogoutPopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="
              fixed inset-0 z-999
              flex items-center justify-center
              backdrop-blur-md bg-black/30
            "
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white p-6 rounded-xl shadow-xl w-80 text-center"
            >
              <h2 className="text-lg font-semibold mb-2 text-gray-700">Log out?</h2>
              <p className="text-sm text-gray-700 mb-4">
                Are you sure you want to logout?
              </p>

              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => setShowLogoutPopup(false)}
                  className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-700"
                >
                  Cancel
                </button>

                <button onClick={handleConfirmLogout} className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700">
                  Logout
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
