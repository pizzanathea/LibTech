"use client";

import { useState } from "react";
import Link from "next/link";

export default function Register() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name"),
      email: formData.get("email") || null,
      nim: formData.get("nim"),        // ← ini yang penting! harus "nim"
      password: formData.get("password"),
    };

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (res.ok) {
        setSuccess("Registrasi berhasil! Silakan login.");
        e.target.reset();
      } else {
        setError(result.error || "Gagal registrasi");
      }
    } catch (err) {
      setError("Koneksi error, coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col justify-center items-center min-h-screen bg-[#F3F6FD] px-4">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 bg-white border border-gray-200 rounded-2xl p-8 w-full max-w-sm shadow-lg"
      >
        <h1 className="text-3xl font-bold text-center text-[#475569] tracking-wide">
          Lib<span className="text-blue-500">Tech</span>
        </h1>

        <p className="text-center text-[#64748B] text-sm -mt-2 mb-2">
          Create your account and start reading.
        </p>

        {error && (
          <p className="text-red-600 text-sm text-center bg-red-50 py-2 rounded-lg font-medium">
            {error}
          </p>
        )}
        {success && (
          <p className="text-green-600 text-sm text-center bg-green-50 py-2 rounded-lg font-medium">
            {success}
          </p>
        )}

        <input
          type="text"
          name="name"
          placeholder="Full name"
          className="border border-gray-300 bg-white text-gray-700 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-400 placeholder-gray-400"
          required
          disabled={loading}
        />

        <input
          type="email"
          name="email"
          placeholder="Email"
          className="border border-gray-300 bg-white text-gray-700 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-400 placeholder-gray-400"
          required
          disabled={loading}
        />

        <input
          type="text"
          name="nim"                    // ← WAJIB "nim" (sesuai DB & route)
          placeholder="NIM"
          className="border border-gray-300 bg-white text-gray-700 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-400 placeholder-gray-400"
          required
          disabled={loading}
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          className="border border-gray-300 bg-white text-gray-700 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-400 placeholder-gray-400"
          required
          minLength={6}
          disabled={loading}
        />

        <button
          type="submit"
          disabled={loading}
          className="bg-blue-500 text-white py-2.5 rounded-xl font-semibold hover:bg-blue-600 transition-all active:scale-[0.97] disabled:opacity-70"
        >
          {loading ? "Mendaftar..." : "Register"}
        </button>

        <p className="text-sm text-gray-600 text-center">
          Already have an account?{" "}
          <Link href="/login" className="text-blue-500 font-medium hover:underline">
            Login here
          </Link>
        </p>
      </form>
    </div>
  );
}