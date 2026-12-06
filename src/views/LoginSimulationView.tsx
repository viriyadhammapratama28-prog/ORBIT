"use client";

import React, { useState } from "react";
import {
  Layers,
  Sparkles,
  Compass,
  HeartHandshake,
  Users,
  MessageSquareText,
  ShieldCheck,
  ArrowRight,
  UserCheck,
  CheckCircle2,
  Lock,
  Mail,
  School,
  GraduationCap,
  Sparkle,
} from "lucide-react";
import { AuthController, RegisterInput } from "@/controllers/authController";
import { DEMO_ACCOUNTS, UserProfile } from "@/models/AuthModel";

interface LoginSimulationViewProps {
  onLoginSuccess: (user: UserProfile) => void;
}

type AuthTab = "demo" | "manual" | "register";

export const LoginSimulationView: React.FC<LoginSimulationViewProps> = ({
  onLoginSuccess,
}) => {
  const [activeTab, setActiveTab] = useState<AuthTab>("demo");
  const [manualEmail, setManualEmail] = useState("");
  const [manualPassword, setManualPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Register state
  const [regData, setRegData] = useState<RegisterInput>({
    name: "",
    email: "",
    role: "Calon Mahasiswa Baru",
    institution: "",
    interestField: "Sains & Teknologi Komputer",
  });

  const handleSelectDemo = async (accountId: string) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const user = await AuthController.loginWithDemo(accountId);
      onLoginSuccess(user);
    } finally {
      setIsLoading(false);
    }
  };

  const handleManualLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const result = await AuthController.loginWithCredentials(
        manualEmail,
        manualPassword
      );
      if (result.success && result.user) {
        onLoginSuccess(result.user);
      } else {
        setErrorMessage(result.error || "Gagal masuk.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const result = await AuthController.register(regData);
      if (result.success && result.user) {
        onLoginSuccess(result.user);
      } else {
        setErrorMessage(result.error || "Gagal mendaftar.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 flex flex-col justify-between overflow-x-hidden">
      {/* Top Navigation Bar */}
      <nav className="w-full bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-100">
            <Layers size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-slate-900">
                ORBIT
              </h1>
              <span className="text-[10px] uppercase font-semibold tracking-wider bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full border border-indigo-200/60">
                Simulasi Login
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Eksplorasi Program Studi & Kesejahteraan Mental Mahasiswa
            </p>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-600 bg-slate-100/80 px-3 py-1.5 rounded-lg border border-slate-200/60">
          <ShieldCheck size={14} className="text-emerald-600" />
          <span>Akses Pengunjung Terproteksi</span>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 md:py-12 flex-1 flex flex-col lg:flex-row items-center gap-10 lg:gap-14">
        {/* Left Column: Branding, Context & Feature Previews */}
        <div className="flex-1 space-y-6 text-left max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold">
            <Sparkles size={14} />
            <span>Gerbang Masuk Eksklusif Pengunjung</span>
          </div>

          <div className="space-y-3">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Akses Penuh Seluruh Fitur Interaktif{" "}
              <span className="text-indigo-600">ORBIT</span>
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Untuk menjamin simulasi pengalaman yang personal dan menyimpan
              progres riset Anda, silakan masuk terlebih dahulu menggunakan akun
              demo 1-klik atau mendaftar secara gratis.
            </p>
          </div>

          {/* Feature Highlights Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 shadow-xs hover:border-indigo-300 transition-all flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <Compass size={16} />
              </div>
              <div className="min-w-0">
                <h3 className="text-xs font-semibold text-slate-800">
                  Kanban Eksplorasi Jurusan
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                  Riset kurikulum, peluang karier, dan kustomisasi checklist
                  studi.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 shadow-xs hover:border-teal-300 transition-all flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                <HeartHandshake size={16} />
              </div>
              <div className="min-w-0">
                <h3 className="text-xs font-semibold text-slate-800">
                  Ruang Pulih Mahasiswa
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                  Kelola adaptasi stres akademik, strategi mandiri & rujukan
                  konseling.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 shadow-xs hover:border-amber-300 transition-all flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <Sparkle size={16} />
              </div>
              <div className="min-w-0">
                <h3 className="text-xs font-semibold text-slate-800">
                  Tes Minat Bakat Gemini AI
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                  Analisis minat 5 dimensi otomatis langsung masuk ke papan
                  Kanban.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 shadow-xs hover:border-indigo-300 transition-all flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                <MessageSquareText size={16} />
              </div>
              <div className="min-w-0">
                <h3 className="text-xs font-semibold text-slate-800">
                  Konseling & Direktori Pakar
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                  Chatbot skrining empati dan 6+ profil psikolog profesional
                  siap rujuk.
                </p>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-100/90 border border-slate-200/70 text-slate-600 text-xs flex items-center gap-2.5">
            <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
            <span>
              Perubahan status kartu, chat, dan kuis Anda akan tersimpan di
              peramban lokal secara aman.
            </span>
          </div>
        </div>

        {/* Right Column: Interactive Login Box */}
        <div className="w-full lg:w-[460px] bg-white rounded-2xl border border-slate-200 shadow-xl shadow-slate-200/50 overflow-hidden flex flex-col">
          {/* Box Header Tabs */}
          <div className="p-6 pb-4 border-b border-slate-100 bg-slate-50/50">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-semibold text-slate-900">
                Autentikasi Pengunjung
              </h3>
              <span className="text-[11px] font-medium text-slate-500">
                Langkah 1 dari 1
              </span>
            </div>

            {/* Tab Navigation */}
            <div className="grid grid-cols-3 gap-1 bg-slate-200/70 p-1 rounded-xl text-xs font-medium">
              <button
                type="button"
                onClick={() => {
                  setActiveTab("demo");
                  setErrorMessage(null);
                }}
                className={`py-2 px-2 rounded-lg transition-all text-center ${
                  activeTab === "demo"
                    ? "bg-white text-indigo-700 shadow-xs font-semibold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                1-Klik Demo
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("manual");
                  setErrorMessage(null);
                }}
                className={`py-2 px-2 rounded-lg transition-all text-center ${
                  activeTab === "manual"
                    ? "bg-white text-indigo-700 shadow-xs font-semibold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Masuk Manual
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("register");
                  setErrorMessage(null);
                }}
                className={`py-2 px-2 rounded-lg transition-all text-center ${
                  activeTab === "register"
                    ? "bg-white text-indigo-700 shadow-xs font-semibold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Daftar Baru
              </button>
            </div>
          </div>

          {/* Form / Tab Body */}
          <div className="p-6 space-y-4">
            {errorMessage && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
                <span className="font-semibold">Perhatian:</span> {errorMessage}
              </div>
            )}

            {/* TAB 1: 1-Click Demo Profiles */}
            {activeTab === "demo" && (
              <div className="space-y-3">
                <p className="text-xs text-slate-500">
                  Pilih salah satu profil mahasiswa percontohan untuk langsung
                  menjelajahi sistem tanpa mengetik:
                </p>

                <div className="space-y-2.5">
                  {DEMO_ACCOUNTS.map((acc, idx) => (
                    <button
                      key={acc.id}
                      type="button"
                      disabled={isLoading}
                      onClick={() => handleSelectDemo(acc.id)}
                      className="w-full text-left p-3.5 rounded-xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/40 hover:shadow-sm transition-all group flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                            idx === 0
                              ? "bg-indigo-100 text-indigo-700"
                              : idx === 1
                              ? "bg-purple-100 text-purple-700"
                              : "bg-teal-100 text-teal-700"
                          }`}
                        >
                          {acc.name
                            .split(" ")
                            .map((n) => n[0])
                            .slice(0, 2)
                            .join("")}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-xs font-bold text-slate-900 group-hover:text-indigo-700 truncate">
                              {acc.name}
                            </p>
                            <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                              {acc.role}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 truncate mt-0.5">
                            {acc.institution}
                          </p>
                          <p className="text-[10px] text-slate-400 truncate">
                            Minat: {acc.interestField}
                          </p>
                        </div>
                      </div>

                      <div className="w-8 h-8 rounded-lg bg-slate-50 text-slate-400 group-hover:bg-indigo-600 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                        <ArrowRight size={14} />
                      </div>
                    </button>
                  ))}
                </div>

                <div className="pt-2 text-center">
                  <p className="text-[11px] text-slate-400">
                    Rekomendasi: Klik salah satu profil di atas untuk simulasi
                    tercepat.
                  </p>
                </div>
              </div>
            )}

            {/* TAB 2: Manual Credentials Login */}
            {activeTab === "manual" && (
              <form onSubmit={handleManualLogin} className="space-y-4">
                <p className="text-xs text-slate-500">
                  Masukkan email dan kata sandi Anda. Anda dapat mengetik akun
                  apa saja untuk keperluan simulasi.
                </p>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 block">
                    Alamat Email / Akun Mahasiswa
                  </label>
                  <div className="relative">
                    <Mail
                      size={15}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      required
                      placeholder="contoh: maba@kampus.id"
                      value={manualEmail}
                      onChange={(e) => setManualEmail(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all text-slate-800 placeholder-slate-400"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-700 block">
                      Kata Sandi
                    </label>
                    <span className="text-[10px] text-indigo-600 cursor-default">
                      Bebas untuk simulasi
                    </span>
                  </div>
                  <div className="relative">
                    <Lock
                      size={15}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={manualPassword}
                      onChange={(e) => setManualPassword(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all text-slate-800 placeholder-slate-400"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-600 pt-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      defaultChecked
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>Ingat sesi masuk di perangkat ini</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-semibold shadow-md shadow-indigo-100 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                >
                  <UserCheck size={16} />
                  <span>
                    {isLoading ? "Menyiapkan Ruang Kerja..." : "Masuk ke ORBIT"}
                  </span>
                </button>
              </form>
            )}

            {/* TAB 3: Register New User */}
            {activeTab === "register" && (
              <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                <p className="text-xs text-slate-500">
                  Daftarkan profil baru Anda untuk menyesuaikan papan eksplorasi
                  jurusan:
                </p>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 block">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="contoh: Fadhil Rahman"
                    value={regData.name}
                    onChange={(e) =>
                      setRegData((prev) => ({ ...prev, name: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all text-slate-800 placeholder-slate-400"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 block">
                      Email
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="fadhil@email.com"
                      value={regData.email}
                      onChange={(e) =>
                        setRegData((prev) => ({ ...prev, email: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all text-slate-800 placeholder-slate-400"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 block">
                      Status Mahasiswa
                    </label>
                    <select
                      value={regData.role}
                      onChange={(e) =>
                        setRegData((prev) => ({ ...prev, role: e.target.value }))
                      }
                      className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all text-slate-800 bg-white"
                    >
                      <option value="Calon Mahasiswa Baru">Calon Maba</option>
                      <option value="Siswa SMA/SMK Kelas 12">Siswa SMA/SMK</option>
                      <option value="Mahasiswa Baru Smt 1">Maba Semester 1</option>
                      <option value="Orang Tua / Guru BK">Orang Tua / BK</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 block">
                    Asal Sekolah / Target Kampus
                  </label>
                  <div className="relative">
                    <School
                      size={15}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      placeholder="contoh: SMAN 1 Bandung / Target ITB"
                      value={regData.institution}
                      onChange={(e) =>
                        setRegData((prev) => ({
                          ...prev,
                          institution: e.target.value,
                        }))
                      }
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all text-slate-800 placeholder-slate-400"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 block">
                    Fokus Minat Utama
                  </label>
                  <div className="relative">
                    <GraduationCap
                      size={15}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      placeholder="contoh: Informatika, Kedokteran, Desain"
                      value={regData.interestField}
                      onChange={(e) =>
                        setRegData((prev) => ({
                          ...prev,
                          interestField: e.target.value,
                        }))
                      }
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all text-slate-800 placeholder-slate-400"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full mt-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-semibold shadow-md shadow-indigo-100 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                >
                  <UserCheck size={16} />
                  <span>
                    {isLoading
                      ? "Mendaftarkan Profil..."
                      : "Daftar & Langsung Masuk"}
                  </span>
                </button>
              </form>
            )}
          </div>

          {/* Box Footer Note */}
          <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span className="flex items-center gap-1.5">
              <Lock size={12} className="text-slate-400" />
              Sistem Simulasi Terisolasi
            </span>
            <span className="text-indigo-600 font-medium">Versi Demo 1.0</span>
          </div>
        </div>
      </main>

      {/* Page Footer */}
      <footer className="w-full border-t border-slate-200/80 bg-white py-4 px-6 text-center text-xs text-slate-500">
        <p>
          © 2026 ORBIT (Ruang Maba) — Platform Eksplorasi Jurusan & Skrining
          Kesehatan Mental Berbasis Gemini AI.
        </p>
      </footer>
    </div>
  );
};
