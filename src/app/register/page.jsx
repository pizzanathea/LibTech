"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { registerUser } from "@/lib/action";

export default function RegisterPage() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState("");

  const validatePassword = (value) => {
    const strongPassword = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
    setPasswordError(
      strongPassword.test(value)
        ? ""
        : "Password minimal 8 karakter, mengandung 1 huruf besar & 1 angka."
    );
  };

  const handleAction = async (formData) => {
    setServerError("");
    setSuccess("");

    const result = await registerUser(formData);

    if (result?.error) {
      setServerError(result.error);
    } else {
      setSuccess("Registrasi berhasil! Silakan login.");
    }
    
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-[#F3F6FD] px-4">
      <form
        action={handleAction}
        className="flex flex-col gap-4 bg-white border border-gray-200 rounded-2xl p-8 w-full max-w-sm shadow-lg"
      >
        {/* Logo */}
        <h1 className="text-3xl font-bold text-center text-[#475569] tracking-wide">
          Lib<span className="text-blue-500">Tech</span>
        </h1>
        <p className="text-center text-[#64748B] text-sm -mt-2 mb-2">
          Create your account and start reading.
        </p>

        {/* Feedback */}
        {serverError && (
          <p className="text-red-600 text-sm text-center bg-red-50 py-2 rounded-lg font-medium">
            {serverError}
          </p>
        )}

        {success && (
          <p className="text-green-600 text-sm text-center bg-green-50 py-2 rounded-lg font-medium">
            {success}
          </p>
        )}

        {/* Inputs */}
        <input
          type="text"
          name="name"
          placeholder="Full name"
          required
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-700 placeholder-gray-400 
                     bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent 
                     transition-all"
        />

        <input
          type="email"
          name="email"
          placeholder="Email"
          required
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-700 placeholder-gray-400 
                     bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent 
                     transition-all"
        />

        <input
          type="text"
          name="nisn"
          placeholder="NISN"
          required
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-700 placeholder-gray-400 
                     bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent 
                     transition-all"
        />

        {/* Password */}
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Password"
            required
            value={password}
            minLength={6}
            onChange={(e) => {
              setPassword(e.target.value);
              validatePassword(e.target.value);
            }}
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

        {passwordError && (
          <p className="text-red-600 text-sm -mt-1">{passwordError}</p>
        )}

        {/* BUTTON */}
        <button
          type="submit"
          disabled={!!passwordError}
          className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 rounded-xl 
                     transition-all duration-200 active:scale-[0.98]"
        >
          Register
        </button>

        {/* FOOTER */}
        <p className="text-center text-sm text-gray-600">
          Already have an account?{" "}
          <Link href="/login" className="text-blue-500 font-medium hover:underline">
            Login here
          </Link>
        </p>
      </form>
    </div>
  );
}
