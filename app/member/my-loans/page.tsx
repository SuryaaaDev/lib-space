"use client";
// =============================================================================
// LibSpace — Halaman Pinjaman Saya (SVG icons, modern design)
// =============================================================================

import { useCallback, useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { useAuth } from "@/lib/auth-context";
import { getLoans, getBooks } from "@/lib/storage";
import { Loan, Book, FINE_PER_DAY } from "@/lib/types";
import {
  IconClock,
  IconCalendar,
  IconBanknotes,
  IconCheckCircle,
  IconBook,
  IconWarning,
  IconClipboard,
} from "@/components/ui/Icons";
import Link from "next/link";

const formatRupiah = (n: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(n);

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

function getLateInfo(dueDateIso: string): { daysLate: number; fine: number } {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDateIso);
  due.setHours(0, 0, 0, 0);
  const MS = 1000 * 60 * 60 * 24;
  const days = Math.ceil((today.getTime() - due.getTime()) / MS);
  return { daysLate: Math.max(0, days), fine: days > 0 ? days * FINE_PER_DAY : 0 };
}

function getDaysRemaining(dueDateIso: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDateIso);
  due.setHours(0, 0, 0, 0);
  return Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function LoanCard({ loan, book }: { loan: Loan; book?: Book }) {
  const isActive = loan.status === "active" || loan.status === "overdue";
  const lateInfo = isActive ? getLateInfo(loan.due_date) : null;
  const daysRemaining = isActive ? getDaysRemaining(loan.due_date) : null;
  const isOverdue = loan.status === "overdue" || (lateInfo?.daysLate ?? 0) > 0;
  const isWarning = !isOverdue && daysRemaining !== null && daysRemaining <= 3;

  const borderColor = isOverdue
    ? "border-rose-200"
    : isWarning
    ? "border-amber-200"
    : "border-slate-100";

  const bgColor = isOverdue
    ? "bg-rose-50/40"
    : isWarning
    ? "bg-amber-50/40"
    : "bg-white";

  const accentColor =
    loan.status === "returned"
      ? "bg-emerald-300"
      : isOverdue
      ? "bg-rose-300"
      : isWarning
      ? "bg-amber-300"
      : "bg-blue-300";

  return (
    <article
      className={[
        "rounded-2xl border shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden animate-fade-in",
        borderColor,
        bgColor,
      ].join(" ")}
    >
      <div className={`h-1 w-full ${accentColor}`} />

      <div className="p-5 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-slate-900 text-sm leading-snug line-clamp-2">
              {loan.book_title}
            </h3>
            {book && <p className="text-xs text-slate-500 mt-0.5">{book.author}</p>}
          </div>
          <div className="flex flex-col items-end gap-1.5 shrink-0">
            {loan.status === "active" && <Badge variant="info">Aktif</Badge>}
            {loan.status === "overdue" && <Badge variant="error">Terlambat</Badge>}
            {loan.status === "returned" && <Badge variant="success">Selesai</Badge>}
            {book && (
              <Badge variant={book.type === "Digital" ? "digital" : "physical"}>
                {book.type}
              </Badge>
            )}
          </div>
        </div>

        {/* Dates grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-50 rounded-xl p-3">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
              <IconCalendar className="w-3.5 h-3.5" />
              Dipinjam
            </div>
            <p className="text-xs font-medium text-slate-700">
              {formatDate(loan.loan_date)}
            </p>
          </div>
          <div className={`rounded-xl p-3 ${isOverdue ? "bg-rose-50" : "bg-slate-50"}`}>
            <div
              className={[
                "flex items-center gap-1.5 text-xs mb-1",
                isOverdue ? "text-rose-400" : "text-slate-400",
              ].join(" ")}
            >
              <IconClock className="w-3.5 h-3.5" />
              Jatuh Tempo
            </div>
            <p
              className={`text-xs font-medium ${
                isOverdue ? "text-rose-700" : "text-slate-700"
              }`}
            >
              {formatDate(loan.due_date)}
            </p>
          </div>
        </div>

        {/* Return date */}
        {loan.return_date && (
          <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 rounded-xl px-3 py-2.5">
            <IconCheckCircle className="w-4 h-4 shrink-0" />
            Dikembalikan: {formatDate(loan.return_date)}
          </div>
        )}

        {/* Late / remaining info */}
        {isActive && daysRemaining !== null && (
          <div
            className={[
              "rounded-xl px-4 py-3 text-sm",
              lateInfo && lateInfo.daysLate > 0
                ? "bg-rose-100 border border-rose-200"
                : daysRemaining <= 3
                ? "bg-amber-100 border border-amber-200"
                : "bg-emerald-50 border border-emerald-100",
            ].join(" ")}
          >
            {lateInfo && lateInfo.daysLate > 0 ? (
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <IconWarning className="w-4 h-4 text-rose-500 shrink-0" />
                  <p className="font-semibold text-rose-700">
                    Terlambat {lateInfo.daysLate} hari
                  </p>
                </div>
                <p className="text-xs text-rose-500 ml-6">
                  Estimasi denda: {formatRupiah(lateInfo.fine)}{" "}
                  <span className="opacity-70">
                    ({lateInfo.daysLate} x {formatRupiah(FINE_PER_DAY)})
                  </span>
                </p>
              </div>
            ) : daysRemaining === 0 ? (
              <div className="flex items-center gap-2 text-amber-700 font-semibold">
                <IconWarning className="w-4 h-4 shrink-0" />
                Jatuh tempo hari ini!
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <IconClock
                  className={`w-4 h-4 shrink-0 ${
                    daysRemaining <= 3 ? "text-amber-600" : "text-emerald-600"
                  }`}
                />
                <p className={daysRemaining <= 3 ? "text-amber-700" : "text-emerald-700"}>
                  Sisa{" "}
                  <span className="font-semibold">{daysRemaining} hari</span>{" "}
                  sebelum jatuh tempo
                </p>
              </div>
            )}
          </div>
        )}

        {/* Fine (returned) */}
        {loan.status === "returned" && loan.fine_amount > 0 && (
          <div
            className={[
              "flex items-center justify-between rounded-xl px-4 py-3 text-sm",
              loan.fine_paid
                ? "bg-emerald-50 border border-emerald-100"
                : "bg-rose-50 border border-rose-100",
            ].join(" ")}
          >
            <div
              className={`flex items-center gap-2 ${
                loan.fine_paid ? "text-emerald-700" : "text-rose-600"
              }`}
            >
              <IconBanknotes className="w-4 h-4 shrink-0" />
              <span>Denda keterlambatan</span>
            </div>
            <div className="text-right">
              <span
                className={`font-bold ${
                  loan.fine_paid ? "text-emerald-700" : "text-rose-600"
                }`}
              >
                {formatRupiah(loan.fine_amount)}
              </span>
              {loan.fine_paid && (
                <p className="text-xs text-emerald-500 mt-0.5">Lunas</p>
              )}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

export default function MyLoansPage() {
  const { currentUser } = useAuth();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [activeTab, setActiveTab] = useState<"active" | "history">("active");

  const loadData = useCallback(() => {
    if (!currentUser) return;
    const all = getLoans()
      .filter((l) => l.user_id === currentUser.id)
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    setLoans(all);
    setBooks(getBooks());
  }, [currentUser]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const activeLoans = loans.filter(
    (l) => l.status === "active" || l.status === "overdue"
  );
  const historyLoans = loans.filter((l) => l.status === "returned");
  const displayed = activeTab === "active" ? activeLoans : historyLoans;

  const pendingFine = activeLoans.reduce((sum, l) => {
    const { fine } = getLateInfo(l.due_date);
    return sum + fine;
  }, 0);

  return (
    <AppShell requireRole="member">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Pinjaman Saya
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Pantau status dan riwayat peminjaman buku Anda.
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center">
                <IconBook className="w-3.5 h-3.5 text-blue-500" />
              </div>
              <p className="text-xs text-slate-500 font-medium">Dipinjam</p>
            </div>
            <p className="text-2xl font-bold text-blue-600">{activeLoans.length}</p>
            <p className="text-xs text-slate-400 mt-0.5">dari 3 maks</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-lg bg-slate-50 flex items-center justify-center">
                <IconClipboard className="w-3.5 h-3.5 text-slate-400" />
              </div>
              <p className="text-xs text-slate-500 font-medium">Riwayat</p>
            </div>
            <p className="text-2xl font-bold text-slate-700">{historyLoans.length}</p>
            <p className="text-xs text-slate-400 mt-0.5">transaksi selesai</p>
          </div>
          <div
            className={[
              "rounded-2xl border p-4 shadow-sm",
              pendingFine > 0
                ? "bg-rose-50 border-rose-200"
                : "bg-emerald-50 border-emerald-100",
            ].join(" ")}
          >
            <div className="flex items-center gap-2 mb-2">
              <div
                className={[
                  "w-7 h-7 rounded-lg flex items-center justify-center",
                  pendingFine > 0 ? "bg-rose-100" : "bg-emerald-100",
                ].join(" ")}
              >
                <IconBanknotes
                  className={`w-3.5 h-3.5 ${
                    pendingFine > 0 ? "text-rose-500" : "text-emerald-500"
                  }`}
                />
              </div>
              <p
                className={`text-xs font-medium ${
                  pendingFine > 0 ? "text-rose-500" : "text-emerald-600"
                }`}
              >
                Denda
              </p>
            </div>
            <p
              className={`text-lg font-bold leading-tight ${
                pendingFine > 0 ? "text-rose-600" : "text-emerald-600"
              }`}
            >
              {pendingFine > 0 ? formatRupiah(pendingFine) : "Nihil"}
            </p>
            <p
              className={`text-xs mt-0.5 ${
                pendingFine > 0 ? "text-rose-400" : "text-emerald-400"
              }`}
            >
              estimasi saat ini
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-slate-100 rounded-xl p-1 w-fit">
          {[
            { key: "active", label: `Aktif (${activeLoans.length})` },
            { key: "history", label: `Riwayat (${historyLoans.length})` },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as "active" | "history")}
              className={[
                "px-4 py-2 rounded-lg text-sm font-medium transition-all",
                activeTab === tab.key
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-700",
              ].join(" ")}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        {displayed.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-24 text-slate-400">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center">
              {activeTab === "active" ? (
                <IconBook className="w-8 h-8 text-slate-300" />
              ) : (
                <IconClipboard className="w-8 h-8 text-slate-300" />
              )}
            </div>
            <div className="text-center">
              <p className="text-base font-medium text-slate-500">
                {activeTab === "active"
                  ? "Tidak ada buku yang sedang dipinjam."
                  : "Belum ada riwayat peminjaman."}
              </p>
              {activeTab === "active" && (
                <p className="text-sm mt-1.5">
                  <Link
                    href="/member"
                    className="text-blue-600 hover:underline font-medium"
                  >
                    Jelajahi Katalog
                  </Link>{" "}
                  untuk meminjam buku.
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 stagger">
            {displayed.map((loan) => (
              <LoanCard
                key={loan.id}
                loan={loan}
                book={books.find((b) => b.id === loan.book_id)}
              />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
