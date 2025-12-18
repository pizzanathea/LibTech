"use client";

import { motion, AnimatePresence } from "framer-motion";

export default function LogoutPopup({ isVisible, onCancel, onConfirm, isLoggingOut }) {
  return (
    <AnimatePresence>
      {isVisible && (
        <>
          {/* BACKDROP */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"
            onClick={onCancel}
          />

          {/* POPUP CARD */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 
              z-50 bg-white rounded-xl p-6 w-[300px] shadow-xl"
          >
            <h1 className="text-lg font-bold mb-2 text-gray-800">Logout?</h1>
            <p className="text-gray-500 text-sm mb-6">
              Yakin mau keluar dari akun ini?
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={onCancel}
                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg text-sm text-gray-700"
              >
                Batal
              </button>

              <button
                onClick={onConfirm}
                disabled={isLoggingOut}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm"
              >
                {isLoggingOut ? "Logging out..." : "Logout"}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
