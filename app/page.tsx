/**
 * ================================
 * HALAMAN LOGIN – IMUNTRACK
 * ================================
 * File ini berfungsi sebagai halaman login utama aplikasi ImunTrack.
 * Menggunakan Next.js App Router dengan Client Component.
 *
 * Fitur utama:
 * - Autentikasi menggunakan NIK dan Nama
 * - Menyimpan token JWT ke localStorage
 * - Redirect berdasarkan role (admin / user)
 * - UI responsif (desktop & mobile)
 * - Feedback error & loading state
 */

"use client";

// ================================
// IMPORT DEPENDENCIES
// ================================
import { useState } from "react";
import { useRouter } from "next/navigation";
import "@fortawesome/fontawesome-free/css/all.min.css";
import Image from "next/image";
import toast from "react-hot-toast";

// ================================
// KOMPONEN LOGIN PAGE
// ================================
export default function LoginPage() {
  /**
   * State untuk menyimpan input NIK
   */
  const [nik, setNik] = useState("");

  /**
   * State untuk menyimpan input Nama Lengkap
   */
  const [name, setName] = useState("");

  /**
   * State untuk menyimpan pesan error login
   */
  const [error, setError] = useState("");

  /**
   * State untuk indikator loading saat proses login
   */
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Router Next.js untuk navigasi halaman
   */
  const router = useRouter();

  // ================================
  // HANDLER SUBMIT FORM LOGIN
  // ================================
  const handleSubmit = async (e?: React.FormEvent) => {
    /**
     * Mencegah reload halaman saat submit form
     */
    e?.preventDefault();

    /**
     * Reset error & aktifkan loading
     */
    setError("");
    setIsLoading(true);

    try {
      /**
       * Kirim request POST ke API login
       */
      const res = await fetch("/api/login", {
        method: "POST",
        body: JSON.stringify({ nik, name }),
        headers: { "Content-Type": "application/json" },
      });

      /**
       * Ambil response JSON dari server
       */
      const data = await res.json();

      /**
       * Jika response error
       */
      if (!res.ok) {
        if (data.error === "Invalid credentials") {
          setError("Kombinasi NIK dan Nama tidak ditemukan.");
        } else {
          setError(data.error || "Login gagal. Silakan coba lagi.");
        }
        setIsLoading(false);
        return;
      }

      /**
       * Simpan token JWT ke localStorage
       */
      localStorage.setItem("token", data.token);

      /**
       * Tampilkan notifikasi sukses
       */
      toast.success(`Selamat datang, ${data.user.name}!`);

      /**
       * Redirect berdasarkan role user
       * - admin → /admin
       * - user → /dashboard
       */
      router.push(data.user.role === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      /**
       * Error jika server tidak bisa diakses
       */
      console.error(err);
      setError("Terjadi kesalahan koneksi server.");
      setIsLoading(false);
    }
  };

  // ================================
  // RENDER UI
  // ================================
  return (
    <div className="flex min-h-screen flex-row font-sans">
      {/* ===================================== */}
      {/* BAGIAN KIRI – VISUAL & BRANDING */}
      {/* Hanya tampil di layar besar (LG+) */}
      {/* ===================================== */}
      <div className="hidden lg:flex w-1/2 bg-slate-900 relative overflow-hidden items-center justify-center">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900 to-slate-900 z-0"></div>

        {/* Pattern dekoratif */}
        <div
          className="absolute inset-0 opacity-20 z-0"
          style={{
            backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
            backgroundSize: "30px 30px",
          }}
        ></div>

        {/* Konten branding */}
        <div className="relative z-10 p-12 text-center text-white max-w-lg">
          <div className="mb-8 flex justify-center">
            <div className="w-24 h-24 bg-white/10 backdrop-blur-lg rounded-2xl flex items-center justify-center border border-white/20 shadow-2xl">
              <i className="fas fa-heartbeat text-5xl text-emerald-400"></i>
            </div>
          </div>
          <h1 className="text-4xl font-bold mb-4 tracking-tight">ImunTrack</h1>
          <p className="text-lg text-slate-300 font-light leading-relaxed">
            Sistem Informasi Pelayanan Imunisasi Terpadu. <br />
            Memantau kesehatan dan jadwal imunisasi anak dengan lebih mudah,
            cepat, dan akurat.
          </p>
        </div>
      </div>

      {/* ===================================== */}
      {/* BAGIAN KANAN – FORM LOGIN */}
      {/* ===================================== */}
      <div className="flex w-full lg:w-1/2 flex-col justify-center bg-white px-8 py-12 sm:px-12 lg:px-20 xl:px-24 transition-all">
        <div className="w-full max-w-sm mx-auto lg:mx-0">
          {/* Logo untuk tampilan mobile */}
          <div className="lg:hidden mb-8">
            <Image
              src="/logo.jpeg"
              alt="Logo Si-Pinter"
              width={60}
              height={60}
              className="rounded-lg shadow-sm"
            />
          </div>

          {/* Header form */}
          <div className="mb-10">
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
              Login Akun
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Silakan masukkan NIK dan Nama sesuai data registrasi.
            </p>
          </div>

          {/* Pesan error */}
          {error && (
            <div className="mb-6 flex items-center gap-3 rounded-lg bg-red-50 p-4 text-sm text-red-600 border-l-4 border-red-500 animate-pulse">
              <i className="fas fa-exclamation-circle text-lg"></i>
              <p>{error}</p>
            </div>
          )}

          {/* Form login */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Input NIK */}
            <div>
              <label
                htmlFor="nik"
                className="block text-sm font-semibold text-slate-700 mb-2"
              >
                Nomor Induk Kependudukan (NIK)
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <i className="fas fa-id-card text-slate-400 group-focus-within:text-emerald-600 transition-colors"></i>
                </div>
                <input
                  id="nik"
                  name="nik"
                  type="text"
                  required
                  placeholder="Contoh: 3201234567890001"
                  value={nik}
                  onChange={(e) => setNik(e.target.value)}
                  className="block w-full rounded-xl border-0 bg-slate-50 py-3.5 pl-11 pr-4 text-slate-900 ring-1 ring-inset ring-slate-200 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-inset focus:ring-emerald-600 sm:text-sm sm:leading-6 transition-all shadow-sm"
                />
              </div>
            </div>

            {/* Input Nama */}
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-semibold text-slate-700 mb-2"
              >
                Nama Lengkap
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <i className="fas fa-user text-slate-400 group-focus-within:text-emerald-600 transition-colors"></i>
                </div>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  placeholder="Masukkan nama lengkap Anda"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="block w-full rounded-xl border-0 bg-slate-50 py-3.5 pl-11 pr-4 text-slate-900 ring-1 ring-inset ring-slate-200 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-inset focus:ring-emerald-600 sm:text-sm sm:leading-6 transition-all shadow-sm"
                />
              </div>
            </div>

            {/* Tombol submit */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="group relative flex w-full justify-center rounded-xl bg-slate-900 px-4 py-3.5 text-sm font-bold text-white shadow-lg hover:bg-emerald-600 hover:shadow-emerald-500/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <svg
                      className="animate-spin h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Memproses...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    Masuk ke Dashboard
                    <i className="fas fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
                  </span>
                )}
              </button>
            </div>
          </form>

          {/* Footer */}
          <div className="mt-10 border-t border-slate-100 pt-6">
            <p className="text-center text-xs text-slate-400">
              &copy; ImunTrack. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
