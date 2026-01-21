/**
 * Penjelasan Kode:
 *
 * Komponen `AdminDashboard` ini berfungsi sebagai halaman kontrol utama untuk administrator
 * pada aplikasi "ImunTrack".
 *
 * Fitur-fitur utama dalam kode ini meliputi:
 * 1. Otentikasi (Auth Check): Memeriksa token JWT di localStorage untuk memastikan pengguna
 * memiliki peran 'admin' sebelum mengizinkan akses ke dashboard.
 * 2. Statistik (Stat Cards): Menampilkan ringkasan jumlah siswa, status imunisasi lengkap,
 * dan yang belum lengkap.
 * 3. Manajemen Data (CRUD):
 * - Create & Update: Menggunakan formulir dalam model "Drawer" (Slide-over) untuk menambah
 * atau mengedit data siswa dan status vaksinasi mereka.
 * - Read: Menampilkan daftar siswa dalam tabel dengan fitur Pencarian (Search) dan
 * Pagination (pembagian halaman).
 * - Delete: Menghapus data siswa dengan konfirmasi keamanan via modal.
 * 4. Visualisasi Status: Menggunakan indikator titik berwarna (hijau/abu-abu) pada tabel
 * untuk melihat kelengkapan setiap jenis vaksin secara cepat.
 * 5. Validasi Input: Memastikan data seperti NIK (harus angka) dan field wajib lainnya terisi
 * sebelum dikirim ke API.
 */

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import jwt from "jsonwebtoken";
import "@fortawesome/fontawesome-free/css/all.min.css";

// --- Types ---
type User = {
  nik: string;
  name: string;
  gender: string;
  birthDate: string;
  school: string;
  class: string;
  imunMR: string;
  imunDT: string;
  imunTd: string;
  imunTD: string;
  imunHPV5: string;
  imunHPV6: string;
  status: string;
};

// --- Components ---

// 1. Stats Card Component
const StatCard = ({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: number;
  icon: string;
  color: string;
}) => (
  <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 shadow-lg flex items-center justify-between transition-transform hover:scale-105">
    <div>
      <p className="text-slate-400 text-sm font-medium uppercase tracking-wider">
        {title}
      </p>
      <p className="text-3xl font-bold text-white mt-1">{value}</p>
    </div>
    <div
      className={`w-12 h-12 rounded-full flex items-center justify-center text-white text-xl ${color}`}
    >
      <i className={icon}></i>
    </div>
  </div>
);

export default function AdminDashboard() {
  const router = useRouter();

  // --- State Management ---
  const [form, setForm] = useState<User>({
    nik: "",
    name: "",
    gender: "",
    birthDate: "",
    school: "",
    class: "",
    imunMR: "",
    imunDT: "",
    imunTd: "",
    imunTD: "",
    imunHPV5: "",
    imunHPV6: "",
    status: "",
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [users, setUsers] = useState<User[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [allowed, setAllowed] = useState(false);
  const [loading, setLoading] = useState(true);

  // UI States
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmMessage, setConfirmMessage] = useState("");
  const [confirmAction, setConfirmAction] = useState<null | (() => void)>(null);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // --- Logic & Validation ---
  const validateField = (name: string, value: string) => {
    switch (name) {
      case "nik":
        if (!value.trim()) return "Wajib diisi";
        if (!/^\d+$/.test(value)) return "Harus angka";
        break;
      case "name":
        if (!value.trim()) return "Wajib diisi";
        break;
      case "gender":
        if (!value) return "Pilih satu";
        break;
      case "birthDate":
        if (!value) return "Wajib diisi";
        break;
      case "class":
        if (!value.trim()) return "Wajib diisi";
        break;
      case "status":
        if (!value) return "Pilih status";
        break;
    }
    return "";
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    const error = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: error }));
  };

  const handleSubmit = async () => {
    let valid = true;
    const newErrors: { [key: string]: string } = {};

    ["nik", "name", "gender", "birthDate", "class", "status"].forEach(
      (field) => {
        const error = validateField(field, form[field as keyof typeof form]);
        if (error) {
          valid = false;
          newErrors[field] = error;
        }
      },
    );

    setErrors(newErrors);

    if (!valid) {
      toast.error("Data belum lengkap/valid.");
      return;
    }

    const url = editing
      ? `/api/admin/user/${editing}`
      : "/api/admin/create-user";
    const method = editing ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const err = await res.json();
        toast.error(err.message || "Gagal menyimpan");
        return;
      }

      toast.success(editing ? "Data diperbarui!" : "Data tersimpan!");
      resetForm();
      setIsDrawerOpen(false);
      fetchUsers();
    } catch {
      toast.error("Terjadi kesalahan jaringan.");
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      setUsers(data);
    } catch {
      console.error("Gagal ambil data");
    }
  };

  const resetForm = () => {
    setForm({
      nik: "",
      name: "",
      gender: "",
      birthDate: "",
      school: "",
      class: "",
      imunMR: "",
      imunDT: "",
      imunTd: "",
      imunTD: "",
      imunHPV5: "",
      imunHPV6: "",
      status: "",
    });
    setEditing(null);
    setErrors({});
  };

  const handleEdit = (user: User) => {
    const formattedBirthDate = new Date(user.birthDate)
      .toISOString()
      .split("T")[0];
    setForm({ ...user, birthDate: formattedBirthDate });
    setEditing(user.nik);
    setIsDrawerOpen(true);
  };

  const handleDelete = (nik: string) => {
    confirmWithToast("Hapus data siswa ini secara permanen?", async () => {
      await fetch(`/api/admin/user/${nik}`, { method: "DELETE" });
      toast.success("Data terhapus.");
      fetchUsers();
      if (editing === nik) {
        resetForm();
        setIsDrawerOpen(false);
      }
    });
  };

  const confirmWithToast = (message: string, action: () => void) => {
    setConfirmMessage(message);
    setConfirmAction(() => () => {
      setConfirmOpen(false);
      action();
    });
    setConfirmOpen(true);
  };

  // --- Auth Check ---
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/");
      return;
    }
    try {
      const decoded = jwt.decode(token) as { role: string };
      if (!decoded || decoded.role !== "admin") {
        router.replace("/");
        return;
      }
      setAllowed(true);
      setLoading(false);
      fetchUsers();
    } catch {
      localStorage.removeItem("token");
      router.replace("/");
    }
  }, [router]);

  // --- Filtering & Pagination ---
  useEffect(() => setCurrentPage(1), [search]);

  const filteredUsers = users.filter((user) =>
    [user.nik, user.name, user.school].some((field) =>
      (field || "").toLowerCase().includes(search.toLowerCase()),
    ),
  );

  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);

  if (loading)
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        Memuat Dashboard...
      </div>
    );
  if (!allowed) return null;

  return (
    <div className="flex min-h-screen bg-slate-900 font-sans text-slate-100 overflow-hidden">
      {/* --- SIDEBAR --- */}
      <aside className="w-64 bg-slate-950 border-r border-slate-800 flex-shrink-0 hidden md:flex flex-col">
        <div className="p-6 flex items-center gap-3 border-b border-slate-800">
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-500/30">
            A
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">Admin Panel</h1>
            <p className="text-xs text-slate-500">Imum Track</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <button className="w-full flex items-center gap-3 px-4 py-3 bg-indigo-600/10 text-indigo-400 rounded-xl border border-indigo-600/20 font-medium">
            <i className="fas fa-users"></i> Data Siswa
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button
            onClick={() =>
              confirmWithToast("Yakin ingin logout?", () => {
                localStorage.removeItem("user");
                localStorage.removeItem("token");
                router.replace("/");
              })
            }
            className="w-full flex items-center gap-2 justify-center px-4 py-2 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white rounded-lg transition-all text-sm font-medium"
          >
            <i className="fas fa-sign-out-alt"></i> Logout
          </button>
        </div>
      </aside>

      {/* --- MAIN CONTENT --- */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Header Mobile & Desktop */}
        <header className="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-6 md:px-8">
          <div className="md:hidden font-bold text-lg">Admin Panel</div>
          <div className="hidden md:block">
            <h2 className="text-xl font-bold text-slate-100">
              Dashboard ImunTrack Admin
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-white">Administrator</p>
              <p className="text-xs text-slate-500">Super User</p>
            </div>
            <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center">
              <i className="fas fa-user-shield text-slate-300"></i>
            </div>
          </div>
        </header>

        {/* Scrollable Area */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8">
          {/* Stats Row */}
          {/* Grid disesuaikan jadi 3 kolom karena kolom perempuan dihapus */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <StatCard
              title="Total Siswa"
              value={users.length}
              icon="fas fa-users"
              color="bg-blue-500"
            />
            <StatCard
              title="Lengkap"
              value={users.filter((u) => u.status === "Lengkap").length}
              icon="fas fa-check-circle"
              color="bg-emerald-500"
            />
            <StatCard
              title="Belum Lengkap"
              value={users.filter((u) => u.status !== "Lengkap").length}
              icon="fas fa-exclamation-circle"
              color="bg-amber-500"
            />
          </div>

          {/* Action Bar */}
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-sm">
            <div className="relative w-full md:w-96">
              <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"></i>
              <input
                type="text"
                placeholder="Cari NIK, Nama, Sekolah..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 text-slate-200 pl-10 pr-4 py-2 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>
            <button
              onClick={() => {
                resetForm();
                setIsDrawerOpen(true);
              }}
              className="w-full md:w-auto px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-medium shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-2"
            >
              <i className="fas fa-plus"></i> Tambah Data
            </button>
          </div>

          {/* Data Table */}
          <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-lg overflow-hidden flex flex-col">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-400">
                <thead className="bg-slate-900/50 text-slate-200 uppercase font-bold text-xs">
                  <tr>
                    <th className="px-6 py-4">Siswa</th>
                    <th className="px-6 py-4">Info Akademik</th>
                    <th className="px-6 py-4">Imunisasi</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700">
                  {paginatedUsers.length > 0 ? (
                    paginatedUsers.map((user) => (
                      <tr
                        key={user.nik}
                        className="hover:bg-slate-700/30 transition-colors group"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-slate-300 font-bold border border-slate-600">
                              {user.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-bold text-white">
                                {user.name}
                              </p>
                              <p className="text-xs">{user.nik}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-slate-200">{user.school}</p>
                          <p className="text-xs">
                            Kelas {user.class} • {user.gender}
                          </p>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-wrap gap-1 max-w-[200px]">
                            {/* Indikator visual imunisasi simple */}
                            {["MR", "DT", "Td", "TD", "HPV5", "HPV6"].map(
                              (v, i) => {
                                // Mapping field ke key object
                                const key = `imun${v}` as keyof User;
                                const val = user[key];
                                const isDone = val === "Sudah";
                                return (
                                  <span
                                    key={i}
                                    className={`w-2 h-2 rounded-full ${isDone ? "bg-emerald-500" : "bg-slate-600"}`}
                                    title={`${v}: ${val}`}
                                  ></span>
                                );
                              },
                            )}
                          </div>
                          <p className="text-xs mt-1 text-slate-500">
                            Hover titik untuk detail
                          </p>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-bold border ${
                              user.status === "Lengkap"
                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                            }`}
                          >
                            {user.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => handleEdit(user)}
                              className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500 hover:text-white flex items-center justify-center transition-colors"
                            >
                              <i className="fas fa-pencil-alt text-xs"></i>
                            </button>
                            <button
                              onClick={() => handleDelete(user.nik)}
                              className="w-8 h-8 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white flex items-center justify-center transition-colors"
                            >
                              <i className="fas fa-trash text-xs"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={5}
                        className="text-center py-10 text-slate-500"
                      >
                        <i className="fas fa-box-open text-4xl mb-3 opacity-50"></i>
                        <p>Tidak ada data ditemukan</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="p-4 border-t border-slate-700 bg-slate-900/30 flex justify-between items-center text-xs text-slate-400">
              <div>
                Halaman {currentPage} dari {totalPages || 1}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 rounded bg-slate-800 border border-slate-700 hover:bg-slate-700 disabled:opacity-50 transition"
                >
                  Prev
                </button>
                <button
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages || totalPages === 0}
                  className="px-3 py-1 rounded bg-slate-800 border border-slate-700 hover:bg-slate-700 disabled:opacity-50 transition"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* --- DRAWER FORM (SLIDE-OVER) --- */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setIsDrawerOpen(false)}
          ></div>

          {/* Panel */}
          <div className="relative w-full max-w-lg h-full bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col animate-slideInRight">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-950">
              <h2 className="text-xl font-bold text-white">
                {editing ? "Edit Siswa" : "Tambah Siswa Baru"}
              </h2>
              <button
                onClick={() => setIsDrawerOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center"
              >
                <i className="fas fa-times"></i>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Personal Info Section */}
              <div>
                <h3 className="text-indigo-400 text-xs font-bold uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">
                  Informasi Pribadi
                </h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">
                        NIK
                      </label>
                      <input
                        type="text"
                        name="nik"
                        value={form.nik}
                        onChange={handleChange}
                        disabled={!!editing}
                        className={`w-full bg-slate-800 border ${errors.nik ? "border-red-500" : "border-slate-700"} rounded p-2 text-sm text-white focus:ring-1 focus:ring-indigo-500 focus:outline-none`}
                      />
                      {errors.nik && (
                        <p className="text-red-500 text-xs mt-1">
                          {errors.nik}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">
                        Nama Lengkap
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        className={`w-full bg-slate-800 border ${errors.name ? "border-red-500" : "border-slate-700"} rounded p-2 text-sm text-white focus:ring-1 focus:ring-indigo-500 focus:outline-none`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">
                        Jenis Kelamin
                      </label>
                      <select
                        name="gender"
                        value={form.gender}
                        onChange={handleChange}
                        className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-sm text-white focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                      >
                        <option value="">Pilih...</option>
                        <option value="Laki - Laki">Laki - Laki</option>
                        <option value="Perempuan">Perempuan</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">
                        Tanggal Lahir
                      </label>
                      <input
                        type="date"
                        name="birthDate"
                        value={form.birthDate}
                        onChange={handleChange}
                        className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-sm text-white focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">
                        Asal Sekolah
                      </label>
                      <input
                        type="text"
                        name="school"
                        value={form.school}
                        onChange={handleChange}
                        className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-sm text-white focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">
                        Kelas
                      </label>
                      <input
                        type="text"
                        name="class"
                        value={form.class}
                        onChange={handleChange}
                        className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-sm text-white focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Vaccine Info Section */}
              <div>
                <h3 className="text-indigo-400 text-xs font-bold uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">
                  Data Imunisasi
                </h3>
                <div className="grid grid-cols-2 gap-x-4 gap-y-4">
                  {["MR", "DT", "Td", "TD", "HPV5", "HPV6"].map((v) => (
                    <div key={v}>
                      <label className="block text-xs text-slate-400 mb-1">
                        Vaksin {v}
                      </label>
                      <select
                        name={`imun${v}`}
                        value={form[`imun${v}` as keyof User]}
                        onChange={handleChange}
                        className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-sm text-white focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                      >
                        <option value="">Status...</option>
                        <option value="Sudah">Sudah</option>
                        <option value="Belum">Belum</option>
                        <option value="Menunggu">Menunggu</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>

              {/* Final Status */}
              <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
                <label className="block text-xs text-slate-400 mb-2">
                  Status Keseluruhan
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      value="Lengkap"
                      checked={form.status === "Lengkap"}
                      onChange={handleChange}
                      className="text-emerald-500 focus:ring-emerald-500 bg-slate-700 border-slate-600"
                    />
                    <span className="text-sm text-white">Lengkap</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      value="Tidak Lengkap"
                      checked={form.status === "Tidak Lengkap"}
                      onChange={handleChange}
                      className="text-red-500 focus:ring-red-500 bg-slate-700 border-slate-600"
                    />
                    <span className="text-sm text-white">Tidak Lengkap</span>
                  </label>
                </div>
                {errors.status && (
                  <p className="text-red-500 text-xs mt-2">{errors.status}</p>
                )}
              </div>
            </div>

            <div className="p-6 border-t border-slate-800 bg-slate-950 flex gap-3">
              <button
                onClick={() => setIsDrawerOpen(false)}
                className="flex-1 py-3 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-medium transition"
              >
                Batal
              </button>
              <button
                onClick={() =>
                  confirmWithToast(
                    editing ? "Simpan perubahan?" : "Tambah data baru?",
                    handleSubmit,
                  )
                }
                className="flex-1 py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold shadow-lg shadow-indigo-600/20 transition"
              >
                {editing ? "Update Data" : "Simpan Data"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- CONFIRMATION MODAL --- */}
      {confirmOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm"></div>
          <div className="relative bg-slate-800 rounded-xl p-6 w-full max-w-sm border border-slate-700 shadow-2xl animate-bounceIn">
            <div className="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center mx-auto mb-4 text-indigo-400">
              <i className="fas fa-question text-xl"></i>
            </div>
            <h3 className="text-lg font-bold text-center text-white mb-2">
              Konfirmasi
            </h3>
            <p className="text-slate-400 text-center text-sm mb-6">
              {confirmMessage}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmOpen(false)}
                className="flex-1 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition"
              >
                Batal
              </button>
              <button
                onClick={() => confirmAction && confirmAction()}
                className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-medium shadow-lg transition"
              >
                Ya, Lanjutkan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tailwind Keyframes for Animation (Inline Style for simplicity in this full-code block) */}
      <style jsx global>{`
        @keyframes slideInRight {
          from {
            transform: translateX(100%);
          }
          to {
            transform: translateX(0);
          }
        }
        .animate-slideInRight {
          animation: slideInRight 0.3s ease-out forwards;
        }
        @keyframes bounceIn {
          0% {
            transform: scale(0.9);
            opacity: 0;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
        .animate-bounceIn {
          animation: bounceIn 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)
            forwards;
        }
      `}</style>
    </div>
  );
}
