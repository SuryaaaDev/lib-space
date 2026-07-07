"use client";
// =============================================================================
// LibSpace — Halaman Login (SVG icons, no emoji)
// =============================================================================

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/lib/toast-context";
import { ToastContainer } from "@/components/ui/Toast";
import { Input } from "@/components/ui/FormFields";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import {
  IconLibrary,
  IconUser,
  IconShieldCheck,
  IconSparkles,
} from "@/components/ui/Icons";

const DEMO_ACCOUNTS = [
  {
    name: "Dewi Rahayu",
    email: "librarian@libspace.id",
    password: "pustakawan123",
    role: "Pustakawan",
    badge: "info" as const,
    description: "Akses penuh: kelola buku & sirkulasi",
  },
  {
    name: "Andi Pratama",
    email: "andi@libspace.id",
    password: "andi123",
    role: "Anggota",
    badge: "success" as const,
    description: "Katalog & peminjaman buku",
  },
  {
    name: "Siti Nurhayati",
    email: "siti@libspace.id",
    password: "siti123",
    role: "Anggota",
    badge: "success" as const,
    description: "Katalog & peminjaman buku",
  },
];

export default function LoginPage() {
  const { login, currentUser, isLoading } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    if (currentUser) {
      router.replace(currentUser.role === "librarian" ? "/librarian" : "/member");
    }
  }, [currentUser, isLoading, router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim()) { setError("Email tidak boleh kosong."); return; }
    if (!password) { setError("Password tidak boleh kosong."); return; }
    setSubmitting(true);
    const success = login(email.trim(), password);
    setSubmitting(false);
    if (!success) {
      setError("Email atau password salah.");
      return;
    }
    showToast("Selamat datang di LibSpace!", "success");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <ToastContainer />

      {/* Left Panel — Branding */}
      <div className="hidden lg:flex lg:w-[45%] bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex-col justify-between p-12 relative overflow-hidden">
        {/* Decorative grid */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:48px_48px]" />

        {/* Top — Logo */}
        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center shadow-lg">
            <IconLibrary className="w-5 h-5 text-white" />
          </div>
          <span className="text-white font-bold text-xl tracking-tight">LibSpace</span>
        </div>

        {/* Center — Headline */}
        <div className="relative space-y-6">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/10 rounded-full px-4 py-2">
            <IconSparkles className="w-4 h-4 text-blue-300" />
            <span className="text-blue-200 text-sm font-medium">Online Data</span>
          </div>
          <h1 className="text-4xl font-bold text-white leading-tight">
            Sistem Perpustakaan<br />
            <span className="text-blue-400">Digital Modern</span>
          </h1>
          <p className="text-slate-400 text-base leading-relaxed max-w-sm">
            Kelola inventaris buku, proses peminjaman, dan hitung denda otomatis — semua tersimpan langsung di browser Anda.
          </p>

          {/* Feature list */}
          <div className="space-y-3 pt-2">
            {[
              "Katalog buku dengan pencarian real-time",
              "Kalkulasi denda otomatis Rp 2.000/hari",
              "Backup via Excel",
            ].map((f) => (
              <div key={f} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-blue-500/20 border border-blue-500/30 flex items-center justify-center shrink-0">
                  <svg className="w-3 h-3 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                  </svg>
                </div>
                <span className="text-slate-300 text-sm">{f}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom */}
        <div className="relative flex items-center gap-2">
          <IconShieldCheck className="w-4 h-4 text-slate-500" />
          <p className="text-slate-500 text-xs">LibSpace v1.1</p>
        </div>
      </div>

      {/* Right Panel — Form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md">

          {/* Mobile Logo */}
          <div className="flex lg:hidden items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center shadow">
              <IconLibrary className="w-5 h-5 text-white" />
            </div>
            <span className="text-slate-900 font-bold text-xl">LibSpace</span>
          </div>

          {/* Heading */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Masuk ke akun Anda</h2>
            <p className="text-slate-500 mt-1.5 text-sm">
              Masukkan email dan password untuk melanjutkan.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <Input
              label="Alamat Email"
              type="email"
              id="email"
              placeholder="nama@libspace.id"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError(""); }}
              autoComplete="email"
              autoFocus
              required
            />
            {/* Password field */}
            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? "text" : "password"}
                id="password"
                placeholder="Masukkan password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(""); }}
                error={error}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-[34px] text-slate-400 hover:text-slate-600 transition-colors"
                aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
              >
                {showPassword ? (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.964-7.178Z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                  </svg>
                )}
              </button>
            </div>
            <Button type="submit" variant="primary" size="lg" isLoading={submitting} className="w-full">
              Masuk
            </Button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-slate-100" />
            <span className="text-xs text-slate-400 font-medium">atau pilih akun demo</span>
            <div className="flex-1 h-px bg-slate-100" />
          </div>

          {/* Demo Accounts */}
          <div className="space-y-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => { setEmail(acc.email); setPassword(acc.password); setError(""); }}
                className={[
                  "w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl border transition-all duration-150 text-left group",
                  email === acc.email
                    ? "border-blue-200 bg-blue-50 shadow-sm"
                    : "border-slate-100 bg-white hover:border-slate-200 hover:shadow-sm",
                ].join(" ")}
              >
                {/* Avatar */}
                <div className={[
                  "w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 transition-colors",
                  email === acc.email
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-500 group-hover:bg-slate-200",
                ].join(" ")}>
                  {acc.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800">{acc.name}</p>
                  <p className="text-xs text-slate-400 truncate">{acc.email}</p>
                </div>
                <Badge variant={acc.badge}>{acc.role}</Badge>
              </button>
            ))}
          </div>

          <p className="text-center text-xs text-slate-400 mt-8">
            LibSpace v1.1 · Offline-First
          </p>
        </div>
      </div>
    </div>
  );
}
