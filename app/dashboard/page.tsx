/**
 * ============================================
 * DASHBOARD SISWA – IMUNTRACK
 * ============================================
 * Halaman ini merupakan Dashboard utama untuk user (siswa/orang tua)
 * setelah login berhasil.
 *
 * Fitur utama:
 * - Autentikasi berbasis JWT (localStorage)
 * - Menampilkan profil siswa & status imunisasi
 * - Timeline imunisasi berdasarkan kelas
 * - Cetak rapor imunisasi ke PDF
 * - Preview poster edukasi & jadwal imunisasi
 * - Kontak admin via WhatsApp
 * - Logout dengan konfirmasi modal
 *
 * Teknologi:
 * - Next.js App Router (Client Component)
 * - Tailwind CSS
 * - FontAwesome Icons
 * - jsPDF + html2canvas (Export PDF)
 */

"use client";

// ============================================
// IMPORT DEPENDENCIES
// ============================================
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import "@fortawesome/fontawesome-free/css/all.min.css";
import Image from "next/image";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import type { CSSProperties } from "react";
import jwt from "jsonwebtoken";
import toast from "react-hot-toast";

// ============================================
// TYPE DEFINITIONS
// ============================================
/**
 * Interface UserData
 * Digunakan untuk mendefinisikan struktur data user
 * yang didecode dari JWT token
 */
interface UserData {
  nik: string;
  name: string;
  role: string;
  birthDate: string;
  gender: string;
  school: string;
  class: string;
  status: string;
  imunMR: string;
  imunDT: string;
  imunTd: string;
  imunTD: string;
  imunHPV5: string;
  imunHPV6: string;
}

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Menentukan warna badge status imunisasi
 */
const getStatusColor = (status: string) => {
  const s = status?.toLowerCase() || "";
  if (s === "sudah")
    return "bg-emerald-100 text-emerald-700 border-emerald-200";
  if (s === "menunggu") return "bg-amber-100 text-amber-700 border-amber-200";
  return "bg-rose-100 text-rose-700 border-rose-200";
};

/**
 * Menentukan icon status imunisasi
 */
const getStatusIcon = (status: string) => {
  const s = status?.toLowerCase() || "";
  if (s === "sudah") return "fa-check-circle";
  if (s === "menunggu") return "fa-clock";
  return "fa-times-circle";
};

/**
 * Format tanggal ke format Indonesia
 */
function formatDate(dateString: string) {
  if (!dateString) return "-";
  const date = new Date(dateString);
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// ============================================
// KOMPONEN REUSABLE
// ============================================

/**
 * Komponen Card Vaksin per Item
 * Menampilkan nama vaksin dan statusnya
 */
const VaccineItem = ({ name, status }: { name: string; status: string }) => (
  <div className="flex items-center justify-between p-3 bg-white border border-gray-100 rounded-xl shadow-sm hover:shadow-md transition-all duration-200">
    <div className="flex items-center gap-3">
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center ${
          status === "Sudah"
            ? "bg-emerald-50 text-emerald-600"
            : "bg-gray-50 text-gray-400"
        }`}
      >
        <i className="fas fa-syringe text-sm"></i>
      </div>
      <span className="font-semibold text-gray-700">{name}</span>
    </div>
    <span
      className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1.5 ${getStatusColor(
        status,
      )}`}
    >
      <i className={`fas ${getStatusIcon(status)}`}></i>
      {status}
    </span>
  </div>
);

/**
 * Komponen Group Timeline berdasarkan Kelas
 */
const ClassGroup = ({
  grade,
  children,
}: {
  grade: string;
  children: React.ReactNode;
}) => (
  <div className="relative pl-8 pb-8 last:pb-0 border-l-2 border-dashed border-gray-200 ml-4">
    <div className="absolute -left-[17px] top-0 bg-white border-2 border-emerald-500 text-emerald-600 w-8 h-8 rounded-full flex items-center justify-center shadow-sm z-10">
      <span className="text-xs font-bold">{grade}</span>
    </div>
    <div className="flex flex-col gap-3">{children}</div>
  </div>
);

// ============================================
// DASHBOARD PAGE
// ============================================
export default function DashboardPage() {
  /**
   * Ref untuk elemen HTML yang akan dicetak ke PDF
   */
  const printRef = useRef<HTMLDivElement>(null);

  /**
   * Router Next.js
   */
  const router = useRouter();

  /**
   * State data user hasil decode JWT
   */
  const [user, setUser] = useState<UserData | null>(null);

  /**
   * State untuk modal preview gambar
   */
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  /**
   * State modal logout
   */
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // ============================================
  // AUTHENTICATION LOGIC
  // ============================================
  useEffect(() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");

      /**
       * Jika token tidak ada → redirect ke login
       */
      if (!token) {
        router.push("/login");
        return;
      }

      try {
        /**
         * Decode JWT token menjadi data user
         */
        const decoded = jwt.decode(token) as unknown as UserData;

        if (decoded) {
          setUser(decoded);
        } else {
          throw new Error("Invalid token");
        }
      } catch (err) {
        /**
         * Jika token rusak / invalid
         */
        console.error(err);
        localStorage.removeItem("token");
        router.push("/login");
      }
    }
  }, [router]);

  // ============================================
  // PRINT PDF LOGIC
  // ============================================
  const handlePrint = async () => {
    const element = printRef.current;
    if (!element) return;

    const toastId = toast.loading("Menyiapkan dokumen...");

    try {
      /**
       * Delay kecil agar font & image render sempurna
       */
      await new Promise((resolve) => setTimeout(resolve, 500));

      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: "#ffffff",
        useCORS: true,
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Rapor_Imunisasi_${user?.name || "Siswa"}.pdf`);
      toast.success("PDF berhasil diunduh!", { id: toastId });
    } catch (error) {
      console.error("Gagal membuat PDF:", error);
      toast.error("Gagal mencetak dokumen", { id: toastId });
    }
  };

  /**
   * Redirect ke WhatsApp Admin
   */
  const handleWA = () => {
    const nomor = "6282297016308";
    const pesan = encodeURIComponent(
      "Halo Admin ImunTrack, saya ingin menanyakan jadwal imunisasi untuk anak saya.",
    );
    window.open(`https://wa.me/${nomor}?text=${pesan}`, "_blank");
  };

  // ============================================
  // LOADING STATE
  // ============================================
  if (!user) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center bg-gray-50 space-y-4">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-gray-400 font-medium animate-pulse">
          Memuat data siswa...
        </p>
      </main>
    );
  }

  // ============================================
  // STYLES KHUSUS UNTUK PRINT PDF
  // ============================================
  const thStyle: CSSProperties = {
    backgroundColor: "#059669",
    color: "white",
    padding: "10px",
    fontSize: "12px",
    border: "1px solid #047857",
  };
  const tdStyle: CSSProperties = {
    border: "1px solid #d1d5db",
    padding: "8px",
    fontSize: "12px",
  };

  /**
   * ==========================================================
   * RENDER UI DASHBOARD
   * (Navbar, Profile, Timeline, Edukasi, PDF, Modal)
   * ==========================================================
   */

  return (
    <div className="min-h-screen bg-[#F3F6F8] font-sans text-gray-800 pb-20">
      {/* --- Navbar Floating --- */}
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-200 px-6 py-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-600 rounded-lg flex items-center justify-center text-white shadow-emerald-200 shadow-lg">
              <i className="fas fa-heartbeat text-xl"></i>
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 leading-tight">
                ImunTrack Dashboard
              </h1>
              <p className="text-xs text-gray-500 font-medium">
                Pantau Status Imunisasi Anak Secara Real-Time
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowLogoutModal(true)}
            className="group flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 hover:bg-rose-50 text-gray-600 hover:text-rose-600 transition-all text-sm font-semibold"
          >
            <span>Keluar</span>
            <i className="fas fa-sign-out-alt group-hover:translate-x-1 transition-transform"></i>
          </button>
        </div>
      </nav>

      {/* --- Main Content --- */}
      <main className="max-w-6xl mx-auto px-4 mt-8 space-y-8">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-3xl p-8 text-white shadow-xl shadow-emerald-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <p className="text-emerald-100 font-medium mb-1">
                Selamat Datang,
              </p>
              <h2 className="text-3xl font-bold tracking-tight">{user.name}</h2>
              <div className="flex items-center gap-3 mt-4">
                <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-lg text-sm font-medium border border-white/30">
                  <i className="fas fa-school mr-2"></i>
                  {user.school}
                </span>
                <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-lg text-sm font-medium border border-white/30">
                  Kelas {user.class}
                </span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <div className="text-right">
                <p className="text-sm text-emerald-100">Status Kesehatan</p>
                <p className="text-xl font-bold flex items-center gap-2">
                  {user.status}
                  {user.status === "Lengkap" ? (
                    <i className="fas fa-check-circle text-white"></i>
                  ) : (
                    <i className="fas fa-exclamation-circle text-yellow-300"></i>
                  )}
                </p>
              </div>
              <button
                onClick={handlePrint}
                className="mt-2 bg-white text-emerald-700 hover:bg-emerald-50 px-5 py-2.5 rounded-full text-sm font-bold shadow-lg transition-transform active:scale-95 flex items-center gap-2"
              >
                <i className="fas fa-print"></i> Cetak Rapor
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* LEFT COLUMN: Student Profile & Quick Stats (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            {/* ID Card Style */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="flex justify-between items-start mb-6">
                <h3 className="font-bold text-gray-800 text-lg">
                  Kartu Pelajar
                </h3>
                <i className="fas fa-id-card text-gray-300 text-2xl"></i>
              </div>

              <div className="flex flex-col items-center mb-6">
                <div className="w-24 h-24 bg-gray-100 rounded-full border-4 border-white shadow-md flex items-center justify-center mb-3">
                  <i className="fas fa-user text-4xl text-gray-300"></i>
                </div>
                <h4 className="text-xl font-bold text-center text-gray-900">
                  {user.name}
                </h4>
                <p className="text-gray-500 text-sm font-mono tracking-wide">
                  {user.nik}
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b border-dashed border-gray-100">
                  <span className="text-gray-500 text-sm">Jenis Kelamin</span>
                  <span className="font-medium text-gray-700">
                    {user.gender}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-dashed border-gray-100">
                  <span className="text-gray-500 text-sm">Tanggal Lahir</span>
                  <span className="font-medium text-gray-700">
                    {formatDate(user.birthDate)}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-dashed border-gray-100">
                  <span className="text-gray-500 text-sm">Sekolah</span>
                  <span className="font-medium text-gray-700 text-right truncate w-32">
                    {user.school}
                  </span>
                </div>
              </div>
            </div>

            {/* Poster Edukasi Mini */}
            <div
              className="bg-rose-50 rounded-2xl p-6 border border-rose-100 text-center relative overflow-hidden group cursor-pointer transition-transform hover:-translate-y-1"
              onClick={() => setSelectedImage("/template.png")}
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-rose-400"></div>
              <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-3 text-rose-500">
                <i className="fas fa-bullhorn"></i>
              </div>
              <h3 className="font-bold text-gray-800 mb-1">
                Pentingnya Imunisasi!
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Cek poster edukasi lengkap disini.
              </p>
              <div className="relative h-40 w-full rounded-lg overflow-hidden shadow-inner bg-white">
                <Image
                  src="/template.png"
                  alt="Poster"
                  fill
                  className="object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                />
              </div>
            </div>

            {/* Jadwal Imunisasi Mini */}
            <div
              className="bg-blue-50 rounded-2xl p-6 border border-blue-100 text-center relative overflow-hidden group cursor-pointer transition-transform hover:-translate-y-1"
              onClick={() => setSelectedImage("/imunisasi.jpeg")}
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-blue-400"></div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3 text-blue-500">
                <i className="fas fa-calendar-alt"></i>
              </div>
              <h3 className="font-bold text-gray-800 mb-1">Jadwal Resmi</h3>
              <p className="text-sm text-gray-600 mb-4">
                Lihat jadwal imunisasi nasional.
              </p>
              <div className="relative h-24 w-full rounded-lg overflow-hidden shadow-inner bg-white">
                <Image
                  src="/imunisasi.jpeg"
                  alt="Jadwal"
                  fill
                  className="object-cover"
                />
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Timeline & Education (8 cols) */}
          <div className="lg:col-span-8 space-y-8">
            {/* Timeline Section */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    Rekam Jejak Imunisasi
                  </h3>
                  <p className="text-gray-500 text-sm">
                    Pantau kelengkapan vaksin ananda berdasarkan tingkatan
                    kelas.
                  </p>
                </div>
                <div className="hidden sm:flex gap-2 text-xs font-medium">
                  <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded">
                    Sudah
                  </span>
                  <span className="px-2 py-1 bg-rose-100 text-rose-700 rounded">
                    Belum
                  </span>
                </div>
              </div>

              {/* Grouping by Kelas Logic */}
              <div className="mt-4">
                <ClassGroup grade="1">
                  <VaccineItem
                    name="Vaksin MR (Campak & Rubella)"
                    status={user.imunMR}
                  />
                  <VaccineItem
                    name="Vaksin DT (Difteri & Tetanus)"
                    status={user.imunDT}
                  />
                </ClassGroup>

                <ClassGroup grade="2">
                  <VaccineItem
                    name="Vaksin Td (Tetanus difteri)"
                    status={user.imunTd}
                  />
                </ClassGroup>

                <ClassGroup grade="5">
                  <VaccineItem
                    name="Vaksin Td Lanjutan"
                    status={user.imunTD || user.imunTd}
                  />
                  <VaccineItem
                    name="Vaksin HPV Dosis 1"
                    status={user.imunHPV5}
                  />
                </ClassGroup>

                <ClassGroup grade="6">
                  <VaccineItem
                    name="Vaksin HPV Dosis 2"
                    status={user.imunHPV6}
                  />
                </ClassGroup>
              </div>

              {/* Status Alert Footer */}
              <div
                className={`mt-6 p-4 rounded-xl flex items-start gap-4 ${user.status === "Lengkap" ? "bg-emerald-50 border border-emerald-100" : "bg-amber-50 border border-amber-100"}`}
              >
                <i
                  className={`fas ${user.status === "Lengkap" ? "fa-check-circle text-emerald-500" : "fa-info-circle text-amber-500"} text-xl mt-0.5`}
                ></i>
                <div>
                  <h4
                    className={`font-bold ${user.status === "Lengkap" ? "text-emerald-800" : "text-amber-800"}`}
                  >
                    {user.status === "Lengkap"
                      ? "Hebat! Imunisasi Lengkap."
                      : "Imunisasi Belum Lengkap"}
                  </h4>
                  <p
                    className={`text-sm mt-1 ${user.status === "Lengkap" ? "text-emerald-700" : "text-amber-700"}`}
                  >
                    {user.status === "Lengkap"
                      ? "Terima kasih telah melindungi masa depan ananda dengan imunisasi lengkap."
                      : "Mohon segera lengkapi imunisasi yang terlewat. Hubungi Puskesmas terdekat atau Admin ImunTrack."}
                  </p>
                </div>
              </div>
            </div>

            {/* Video & Action Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Video Card */}
              <div className="bg-gray-900 rounded-2xl overflow-hidden shadow-lg text-white relative">
                <div className="absolute top-4 left-4 z-10 bg-black/50 backdrop-blur px-3 py-1 rounded-full text-xs font-bold border border-white/20">
                  <i className="fas fa-play-circle mr-2"></i>Edukasi
                </div>
                <iframe
                  src="https://www.youtube.com/embed/2mSwAfR_3Mo"
                  title="Edukasi Imunisasi"
                  className="w-full h-56 md:h-full object-cover opacity-80 hover:opacity-100 transition-opacity"
                  allowFullScreen
                ></iframe>
              </div>

              {/* CTA Card */}
              <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl p-6 text-white shadow-lg flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-bold mb-2">Butuh Bantuan?</h3>
                  <p className="text-indigo-100 text-sm mb-4">
                    Jika ada jadwal yang terlewat atau data yang tidak sesuai,
                    silakan hubungi admin kami via WhatsApp.
                  </p>
                </div>
                <div className="space-y-3">
                  <button
                    onClick={handleWA}
                    className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 rounded-xl shadow transition-colors flex items-center justify-center gap-2"
                  >
                    <i className="fab fa-whatsapp text-lg"></i> Hubungi Admin
                  </button>
                  <a
                    href="https://docs.google.com/forms/d/e/1FAIpQLSeYOwuKAkxd4fMbLlctPkF5nJmGXnHRrnamHP5vr2Sp36A_gw/viewform?usp=publish-editor"
                    target="_blank"
                    rel="noreferrer"
                    className="w-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 text-sm"
                  >
                    <i className="fas fa-poll-h"></i> Isi Kuisioner
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* --- Print Template (Hidden) --- */}
      <div className="overflow-hidden h-0 w-0">
        <div
          ref={printRef}
          style={{
            width: "210mm",
            minHeight: "297mm",
            padding: "20mm",
            backgroundColor: "white",
            color: "#111827",
            fontFamily: "Arial, sans-serif",
          }}
        >
          {/* Header Surat */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              borderBottom: "3px solid #059669",
              paddingBottom: "15px",
              marginBottom: "20px",
            }}
          >
            {/* Gunakan Base64 atau URL absolut untuk gambar di production agar html2canvas merender dengan benar */}
            <div
              style={{
                fontSize: "24px",
                fontWeight: "bold",
                color: "#059669",
                flex: 1,
              }}
            >
              RAPOR IMUNISASI SISWA
            </div>
            <div
              style={{ textAlign: "right", fontSize: "12px", color: "#6b7280" }}
            >
              ImunTrack
            </div>
          </div>

          {/* Info Siswa Table Style */}
          <table
            style={{ width: "100%", marginBottom: "25px", fontSize: "14px" }}
          >
            <tbody>
              <tr>
                <td
                  style={{
                    width: "120px",
                    padding: "5px 0",
                    fontWeight: "bold",
                  }}
                >
                  Nama
                </td>
                <td>: {user.name}</td>
                <td
                  style={{
                    width: "120px",
                    padding: "5px 0",
                    fontWeight: "bold",
                  }}
                >
                  Sekolah
                </td>
                <td>: {user.school}</td>
              </tr>
              <tr>
                <td style={{ padding: "5px 0", fontWeight: "bold" }}>NIK</td>
                <td>: {user.nik}</td>
                <td style={{ padding: "5px 0", fontWeight: "bold" }}>Kelas</td>
                <td>: {user.class}</td>
              </tr>
              <tr>
                <td style={{ padding: "5px 0", fontWeight: "bold" }}>
                  Tgl Lahir
                </td>
                <td>: {formatDate(user.birthDate)}</td>
                <td style={{ padding: "5px 0", fontWeight: "bold" }}>
                  J. Kelamin
                </td>
                <td>: {user.gender}</td>
              </tr>
            </tbody>
          </table>

          {/* Tabel Status */}
          <h3
            style={{
              fontSize: "16px",
              fontWeight: "bold",
              marginBottom: "10px",
              color: "#059669",
            }}
          >
            Riwayat Imunisasi
          </h3>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "12px",
            }}
          >
            <thead>
              <tr>
                <th style={thStyle}>Tingkat</th>
                <th style={thStyle}>Jenis Vaksin</th>
                <th style={thStyle}>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={tdStyle}>Kelas 1</td>
                <td style={tdStyle}>MR (Campak Rubella)</td>
                <td style={tdStyle}>{user.imunMR}</td>
              </tr>
              <tr>
                <td style={tdStyle}>Kelas 1</td>
                <td style={tdStyle}>DT (Difteri Tetanus)</td>
                <td style={tdStyle}>{user.imunDT}</td>
              </tr>
              <tr>
                <td style={tdStyle}>Kelas 2</td>
                <td style={tdStyle}>Td (Tetanus difteri)</td>
                <td style={tdStyle}>{user.imunTd}</td>
              </tr>
              <tr>
                <td style={tdStyle}>Kelas 5</td>
                <td style={tdStyle}>Td Lanjutan</td>
                <td style={tdStyle}>{user.imunTD || user.imunTd}</td>
              </tr>
              <tr>
                <td style={tdStyle}>Kelas 5</td>
                <td style={tdStyle}>HPV Dosis 1</td>
                <td style={tdStyle}>{user.imunHPV5}</td>
              </tr>
              <tr>
                <td style={tdStyle}>Kelas 6</td>
                <td style={tdStyle}>HPV Dosis 2</td>
                <td style={tdStyle}>{user.imunHPV6}</td>
              </tr>
            </tbody>
          </table>

          {/* Footer Surat */}
          <div
            style={{
              marginTop: "50px",
              display: "flex",
              justifyContent: "space-between",
              fontSize: "12px",
            }}
          >
            <div style={{ width: "60%" }}>
              <p style={{ fontWeight: "bold", marginBottom: "5px" }}>
                Catatan:
              </p>
              <p>
                Dokumen ini adalah bukti pencatatan digital imunisasi siswa.
                Jika status Belum, mohon segera hubungi fasilitas kesehatan
                terdekat.
              </p>
            </div>
            <div style={{ width: "30%", textAlign: "center" }}>
              <p>
                Jakarta,{" "}
                {new Date().toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
              <p
                style={{
                  marginTop: "60px",
                  fontWeight: "bold",
                  borderTop: "1px solid #000",
                  display: "inline-block",
                  padding: "0 20px",
                }}
              >
                Petugas UKS / Puskesmas
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* --- Modals --- */}

      {/* Image Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 transition-opacity"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-4xl w-full bg-transparent rounded-2xl overflow-hidden shadow-2xl animate-scaleIn">
            <button className="absolute top-4 right-4 bg-black/50 text-white rounded-full p-2 hover:bg-black/70 transition z-10">
              <i className="fas fa-times text-xl w-6 h-6 flex items-center justify-center"></i>
            </button>
            <Image
              src={selectedImage}
              alt="Preview"
              width={1200}
              height={800}
              className="w-full h-auto object-contain rounded-xl"
            />
          </div>
        </div>
      )}

      {/* Logout Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-50 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 transform transition-all scale-100">
            <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center mb-4 mx-auto text-rose-500">
              <i className="fas fa-sign-out-alt text-xl"></i>
            </div>
            <h3 className="text-xl font-bold text-center text-gray-900 mb-2">
              Ingin Keluar?
            </h3>
            <p className="text-sm text-gray-500 text-center mb-6">
              Anda harus login kembali untuk mengakses data imunisasi ini nanti.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                className="px-4 py-2.5 rounded-xl bg-gray-100 text-gray-700 font-semibold hover:bg-gray-200 transition"
                onClick={() => setShowLogoutModal(false)}
              >
                Batal
              </button>
              <button
                className="px-4 py-2.5 rounded-xl bg-rose-600 text-white font-semibold hover:bg-rose-700 shadow-lg shadow-rose-200 transition"
                onClick={() => {
                  localStorage.removeItem("user");
                  localStorage.removeItem("token");
                  toast.success("Berhasil logout!");
                  router.push("/");
                }}
              >
                Ya, Keluar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
