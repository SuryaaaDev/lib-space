"use client";
// =============================================================================
// LibSpace — Dashboard Librarian dengan Grafik (Recharts v3)
// =============================================================================

import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { getBooks, getLoans, getUsers, getCategories } from "@/lib/storage";
import { Book, Loan } from "@/lib/types";
import Link from "next/link";
import {
  IconBook,
  IconClipboard,
  IconUsers,
  IconBanknotes,
  IconWarning,
  IconChartBar,
  IconArrowRight,
} from "@/components/ui/Icons";
import {
  LoanActivityChart,
  CategoryDistributionChart,
  LoanStatusChart,
  BarChartLegend,
  MonthlyLoanData,
  CategoryData,
  LoanStatusData,
} from "@/components/ui/Charts";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface Stats {
  totalBooks: number;
  totalTitles: number;
  activeLoans: number;
  overdueLoans: number;
  totalFine: number;
  finePaid: number;
  totalMembers: number;
}

// ---------------------------------------------------------------------------
// Stat Card
// ---------------------------------------------------------------------------
function StatCard({
  label, value, sub, colorClass, bgClass, icon,
}: {
  label: string;
  value: string | number;
  sub?: string;
  colorClass: string;
  bgClass: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-md transition-all duration-200 animate-fade-in">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</p>
          <p className={`text-2xl font-bold mt-1.5 ${colorClass}`}>{value}</p>
          {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
        </div>
        <div className={`w-11 h-11 rounded-2xl ${bgClass} flex items-center justify-center shrink-0`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const formatRupiah = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n);

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

const statusStyle: Record<string, string> = {
  active:   "bg-blue-50 text-blue-700 border border-blue-100",
  overdue:  "bg-rose-50 text-rose-700 border border-rose-100",
  returned: "bg-emerald-50 text-emerald-700 border border-emerald-100",
};
const statusLabel: Record<string, string> = {
  active: "Aktif", overdue: "Terlambat", returned: "Dikembalikan",
};

/**
 * Hitung data peminjaman per bulan untuk 6 bulan terakhir.
 * Iterasi seluruh loans dan kelompokkan berdasarkan bulan loan_date / return_date.
 */
function buildMonthlyData(loans: Loan[]): MonthlyLoanData[] {
  const now = new Date();
  // Buat array 6 bulan terakhir (dari terlama ke terbaru)
  const months: MonthlyLoanData[] = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    return {
      month: d.toLocaleDateString("id-ID", { month: "short", year: "2-digit" }),
      dipinjam: 0,
      dikembalikan: 0,
    };
  });

  loans.forEach((loan) => {
    // Cocokkan loan_date ke bulan yang tepat
    const loanDate = new Date(loan.loan_date);
    months.forEach((m, idx) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - idx), 1);
      const isMonth =
        loanDate.getFullYear() === d.getFullYear() &&
        loanDate.getMonth() === d.getMonth();
      if (isMonth) m.dipinjam++;
    });

    // Cocokkan return_date jika sudah dikembalikan
    if (loan.return_date) {
      const returnDate = new Date(loan.return_date);
      months.forEach((m, idx) => {
        const d = new Date(now.getFullYear(), now.getMonth() - (5 - idx), 1);
        const isMonth =
          returnDate.getFullYear() === d.getFullYear() &&
          returnDate.getMonth() === d.getMonth();
        if (isMonth) m.dikembalikan++;
      });
    }
  });

  return months;
}

/**
 * Hitung distribusi buku per kategori.
 * Hanya tampilkan top 7 + gabungkan sisanya sebagai "Lainnya".
 */
function buildCategoryData(books: Book[]): CategoryData[] {
  const counts: Record<string, number> = {};
  books.forEach((b) => {
    counts[b.category] = (counts[b.category] ?? 0) + b.total_stock;
  });

  const sorted = Object.entries(counts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  if (sorted.length <= 7) return sorted;

  const top = sorted.slice(0, 6);
  const rest = sorted.slice(6).reduce((sum, d) => sum + d.value, 0);
  return [...top, { name: "Lainnya", value: rest }];
}

/**
 * Hitung distribusi status peminjaman.
 */
function buildStatusData(loans: Loan[]): LoanStatusData[] {
  const active   = loans.filter((l) => l.status === "active").length;
  const overdue  = loans.filter((l) => l.status === "overdue").length;
  const returned = loans.filter((l) => l.status === "returned").length;
  return [
    { name: "Aktif",        value: active,   color: "#2563EB" },
    { name: "Terlambat",    value: overdue,  color: "#EF4444" },
    { name: "Dikembalikan", value: returned, color: "#10B981" },
  ].filter((d) => d.value > 0);
}

// ---------------------------------------------------------------------------
// Halaman Dashboard
// ---------------------------------------------------------------------------
export default function LibrarianDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentLoans, setRecentLoans] = useState<Loan[]>([]);
  const [monthlyData, setMonthlyData] = useState<MonthlyLoanData[]>([]);
  const [categoryData, setCategoryData] = useState<CategoryData[]>([]);
  const [statusData, setStatusData] = useState<LoanStatusData[]>([]);

  useEffect(() => {
    const books: Book[] = getBooks();
    const loans: Loan[] = getLoans();
    const users = getUsers();

    const activeLoans  = loans.filter((l) => l.status === "active" || l.status === "overdue");
    const overdueLoans = loans.filter((l) => l.status === "overdue");
    const totalFine    = loans.filter((l) => l.fine_amount > 0 && !l.fine_paid && l.status !== "returned").reduce((s, l) => s + l.fine_amount, 0);
    const finePaid     = loans.filter((l) => l.fine_amount > 0 && l.fine_paid).reduce((s, l) => s + l.fine_amount, 0);
    const members      = users.filter((u) => u.role === "member");

    setStats({
      totalBooks:   books.reduce((s, b) => s + b.total_stock, 0),
      totalTitles:  books.length,
      activeLoans:  activeLoans.length,
      overdueLoans: overdueLoans.length,
      totalFine,
      finePaid,
      totalMembers: members.length,
    });

    // Recent loans
    const sorted = [...loans].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    setRecentLoans(sorted.slice(0, 6));

    // Chart data
    setMonthlyData(buildMonthlyData(loans));
    setCategoryData(buildCategoryData(books));
    setStatusData(buildStatusData(loans));
  }, []);

  return (
    <AppShell requireRole="librarian">
      <div className="space-y-8">

        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
          <p className="text-slate-500 mt-1 text-sm">
            {new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>

        {/* Stat Cards */}
        {stats ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 stagger">
            <StatCard label="Total Judul"      value={stats.totalTitles}              sub={`${stats.totalBooks} eksemplar`}    colorClass="text-slate-900"   bgClass="bg-slate-100"   icon={<IconBook      className="w-5 h-5 text-slate-500"   />} />
            <StatCard label="Dipinjam"         value={stats.activeLoans}              sub="buku sedang dipinjam"               colorClass="text-blue-600"    bgClass="bg-blue-50"     icon={<IconChartBar  className="w-5 h-5 text-blue-500"    />} />
            <StatCard label="Terlambat"        value={stats.overdueLoans}             sub="perlu penagihan segera"             colorClass="text-rose-500"    bgClass="bg-rose-50"     icon={<IconWarning   className="w-5 h-5 text-rose-400"   />} />
            <StatCard label="Denda Tertunggak" value={formatRupiah(stats.totalFine)}  sub="belum dibayar"                      colorClass="text-amber-600"   bgClass="bg-amber-50"    icon={<IconBanknotes className="w-5 h-5 text-amber-500"  />} />
            <StatCard label="Denda Dibayar"    value={formatRupiah(stats.finePaid)}   sub="sudah dilunasi"                     colorClass="text-emerald-600" bgClass="bg-emerald-50"  icon={<IconBanknotes className="w-5 h-5 text-emerald-500"/>} />
            <StatCard label="Anggota"          value={stats.totalMembers}             sub="akun terdaftar"                     colorClass="text-violet-600"  bgClass="bg-violet-50"   icon={<IconUsers     className="w-5 h-5 text-violet-500"  />} />
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-2xl h-24 skeleton" />
            ))}
          </div>
        )}

        {/* ── GRAFIK ROW 1: Aktivitas Peminjaman (full width) ── */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-semibold text-slate-800">Aktivitas Peminjaman</h2>
              <p className="text-xs text-slate-400 mt-0.5">6 bulan terakhir</p>
            </div>
            <BarChartLegend />
          </div>
          <LoanActivityChart data={monthlyData} />
        </div>

        {/* ── GRAFIK ROW 2: Kategori + Status (side by side) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Distribusi Kategori */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <div className="mb-4">
              <h2 className="font-semibold text-slate-800">Distribusi Kategori</h2>
              <p className="text-xs text-slate-400 mt-0.5">Berdasarkan jumlah eksemplar</p>
            </div>
            <CategoryDistributionChart data={categoryData} />
          </div>

          {/* Status Peminjaman */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <div className="mb-4">
              <h2 className="font-semibold text-slate-800">Status Sirkulasi</h2>
              <p className="text-xs text-slate-400 mt-0.5">Seluruh riwayat peminjaman</p>
            </div>
            <LoanStatusChart data={statusData} />
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            href="/librarian/books"
            className="group bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-2xl p-5 flex items-center gap-5 transition-all duration-200 shadow-sm hover:shadow-md"
          >
            <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <IconBook className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <p className="font-semibold">Kelola Buku</p>
              <p className="text-blue-200 text-xs mt-0.5">Tambah, edit, hapus & ekspor inventaris</p>
            </div>
            <IconArrowRight className="w-5 h-5 text-blue-300 group-hover:translate-x-1 transition-transform" />
          </Link>

          <Link
            href="/librarian/circulation"
            className="group bg-gradient-to-br from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white rounded-2xl p-5 flex items-center gap-5 transition-all duration-200 shadow-sm hover:shadow-md"
          >
            <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <IconClipboard className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <p className="font-semibold">Sirkulasi</p>
              <p className="text-emerald-100 text-xs mt-0.5">Proses peminjaman & pengembalian</p>
            </div>
            <IconArrowRight className="w-5 h-5 text-emerald-300 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Recent Loans Table */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-50 flex items-center justify-between">
            <h2 className="font-semibold text-slate-800">Transaksi Terbaru</h2>
            <Link href="/librarian/circulation" className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
              Lihat semua <IconArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50/60 text-slate-400 text-xs uppercase tracking-wider">
                  <th className="text-left px-6 py-3 font-medium">Anggota</th>
                  <th className="text-left px-6 py-3 font-medium">Buku</th>
                  <th className="text-left px-6 py-3 font-medium">Jatuh Tempo</th>
                  <th className="text-left px-6 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {recentLoans.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-14 text-slate-400 text-sm">
                      Belum ada transaksi.
                    </td>
                  </tr>
                ) : (
                  recentLoans.map((loan) => (
                    <tr key={loan.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-3.5 font-medium text-slate-800">{loan.user_name}</td>
                      <td className="px-6 py-3.5 text-slate-500 max-w-[200px] truncate">{loan.book_title}</td>
                      <td className="px-6 py-3.5 text-slate-500 text-xs">{formatDate(loan.due_date)}</td>
                      <td className="px-6 py-3.5">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusStyle[loan.status]}`}>
                          {statusLabel[loan.status]}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </AppShell>
  );
}
