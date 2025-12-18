"use client";

import {
  LayoutDashboard,
  BookOpen,
  ClipboardCheck,
  Clock,
  LogOut,
} from "lucide-react";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { signOut } from "next-auth/react";

export default function LayoutPetugas({ children }) {
  const path = usePathname();

  const menu = [
    { name: "Dashboard", icon: <LayoutDashboard size={20} />, href: "/petugas" },
    {
      name: "Validasi Pengembalian",
      icon: <ClipboardCheck size={20} />,
      href: "/petugas/validasi-pengembalian",
    },
    {
      name: "Validasi Peminjaman",
      icon: <ClipboardCheck size={20} />,
      href: "/petugas/validasi-peminjaman",
    },
  ];

  return (
    <div className="min-h-screen flex bg-[#F5F7FA]">

      {/* SIDEBAR */}
      <aside className="w-64 min-h-screen bg-white shadow-xl border-r border-gray-200 p-6 flex flex-col justify-between">

        {/* LOGO */}
        <div>
          <h1 className="text-2xl font-semibold text-black">
            Lib<span className="text-blue-600 font-bold">Tech</span> Petugas
          </h1>

          {/* MENU */}
          <nav className="mt-8 flex flex-col gap-2">
            {menu.map((item) => {
              const active = path === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm
                    ${
                      active
                        ? "bg-blue-600 text-white shadow-md scale-[1.02]"
                        : "text-gray-700 hover:bg-gray-100"
                    }
                  `}
                >
                  {item.icon}
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* LOGOUT */}
        <button
          onClick={async () => {
            try {
              await signOut({ redirect: false });
              location.href = "/login";
            } catch (e) {
              console.error("logout admin error", e);
            }
          }}
          className="w-full bg-red-600 text-white py-3 rounded-full text-sm font-medium hover:bg-red-700 transition-all flex items-center justify-center gap-2"
        >
          <LogOut size={18} /> Logout Petugas
        </button>
      </aside>

      {/* CONTENT */}
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
