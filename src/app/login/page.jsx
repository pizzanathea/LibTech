"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (res?.error) {
      setError("Email atau password salah.");
      return;
    }

    const session = await fetch("/api/auth/session").then((r) => r.json());
    const role = session?.user?.role;

    if (role === "admin") router.push("/admin");
    else if (role === "petugas") router.push("/petugas");
    else router.push("/");
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-[#F3F6FD] px-4">
      <form
        onSubmit={handleLogin}
        className="flex flex-col gap-4 bg-white border border-gray-200 rounded-2xl p-8 w-full max-w-sm shadow-lg"
      >
        {/* Logo */}
        <h1 className="text-3xl font-bold text-center text-[#475569] tracking-wide">
          Lib<span className="text-blue-500">Tech</span>
        </h1>
        <p className="text-center text-[#64748B] text-sm -mt-2 mb-2">
          Login to continue exploring.
        </p>

        {/* Error */}
        {error && (
          <p className="text-red-600 text-sm text-center bg-red-50 py-2 rounded-lg font-medium">
            {error}
          </p>
        )}

        {/* Email */}
        <input
          type="email"
          placeholder="Email"
          required
          disabled={loading}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-700 placeholder-gray-400 
          bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent 
          transition-all"
        />

        {/* Password */}
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            required
            disabled={loading}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-gray-300 px-4 py-3 pr-12 text-gray-700 placeholder-gray-400 
            bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent 
            transition-all"
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>

        {/* BUTTON */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 rounded-xl 
          transition-all duration-200 active:scale-[0.98]"
        >
          {loading ? "Processing..." : "Login"}
        </button>

        {/* FOOTER */}
        <p className="text-center text-sm text-gray-600">
          Don’t have an account?{" "}
          <Link href="/register" className="text-blue-500 font-medium hover:underline">
            Register now
          </Link>
        </p>
      </form>
    </div>
  );
}
