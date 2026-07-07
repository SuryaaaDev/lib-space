"use client";
// =============================================================================
// LibSpace — Halaman Sirkulasi (SVG icons, modern design)
// =============================================================================

import { useCallback, useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/FormFields";
import { useToast } from "@/lib/toast-context";
import { getBooks, getLoans, getUsers, processLoan, processReturn } from "@/lib/storage";
import { Book, Loan, User, MAX_LOANS_PER_MEMBER, FINE_PER_DAY } from "@/lib/types";
import {
  IconPlus, IconMagnifyingGlass, IconClock, IconBanknotes,
  IconCheckCircle, IconWarning, IconRefresh,
} from "@/components/ui/Icons";

const formatRupiah = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n);

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

function previewFine(dueDateIso: string): { daysLate: number; fine: number } {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const due   = new Date(dueDateIso); due.setHours(0, 0, 0, 0);
  const MS    = 1000 * 60 * 60 * 24;
  const days  = Math.ceil((today.getTime() - due.getTime()) / MS);
  return { daysLate: Math.max(0, days), fine: days > 0 ? days * FINE_PER_DAY : 0 };
}

const STATUS_BADGE: Record<string, { variant: "info"|"error"|"success"|"neutral"; label: string }> = {
  active:   { variant: "info",    label: "Aktif" },
  overdue:  { variant: "error",   label: "Terlambat" },
  returned: { variant: "success", label: "Dikembalikan" },
};

export default function CirculationPage() {
  const { showToast } = useToast();
  const [loans,   setLoans]   = useState<Loan[]>([]);
  const [books,   setBooks]   = useState<Book[]>([]);
  const [members, setMembers] = useState<User[]>([]);
  const [activeTab, setActiveTab] = useState<"all"|"active"|"overdue"|"returned">("all");
  const [search,  setSearch]  = useState("");
  const [showLoanModal, setShowLoanModal] = useState(false);
  const [loanUserId, setLoanUserId] = useState("");
  const [loanBookId, setLoanBookId] = useState("");
  const [returnTarget, setReturnTarget] = useState<Loan | null>(null);

  const loadData = useCallback(() => {
    setLoans(getLoans());
    setBooks(getBooks());
    setMembers(getUsers().filter((u) => u.role === "member"));
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const filtered = loans
    .filter((l) => activeTab === "all" || l.status === activeTab)
    .filter((l) => {
      const q = search.toLowerCase();
      return l.user_name.toLowerCase().includes(q) || l.book_title.toLowerCase().includes(q);
    })
    .sort((a, b) => {
      const ord: Record<string, number> = { overdue: 0, active: 1, returned: 2 };
      const d = (ord[a.status] ?? 3) - (ord[b.status] ?? 3);
      return d !== 0 ? d : new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  const handleLoan = () => {
    if (!loanUserId || !loanBookId) { showToast("Pilih anggota dan buku.", "warning"); return; }
    try {
      processLoan(loanUserId, loanBookId, MAX_LOANS_PER_MEMBER);
      loadData(); setShowLoanModal(false); setLoanUserId(""); setLoanBookId("");
      showToast("Peminjaman berhasil diproses!", "success");
    } catch (err) { showToast((err as Error).message, "error"); }
  };

  const handleReturn = () => {
    if (!returnTarget) return;
    try {
      const result = processReturn(returnTarget.id);
      const { daysLate } = previewFine(returnTarget.due_date);
      loadData(); setReturnTarget(null);
      if (result.fine_amount > 0) {
        showToast(`Dikembalikan. Denda: ${formatRupiah(result.fine_amount)} (${daysLate} hari terlambat).`, "warning");
      } else {
        showToast("Buku dikembalikan tepat waktu.", "success");
      }
    } catch (err) { showToast((err as Error).message, "error"); }
  };

  const memberOptions = members.map((u) => ({ value: u.id, label: `${u.name} — ${u.email}` }));
  const availableBooks = books.filter((b) => b.stock_quantity > 0);
  const bookOptions = availableBooks.map((b) => ({ value: b.id, label: `${b.title} (stok: ${b.stock_quantity})` }));

  const counts = {
    all:      loans.length,
    active:   loans.filter((l) => l.status === "active").length,
    overdue:  loans.filter((l) => l.status === "overdue").length,
    returned: loans.filter((l) => l.status === "returned").length,
  };

  const TABS: { key: typeof activeTab; label: string; color?: string }[] = [
    { key: "all",      label: `Semua (${counts.all})` },
    { key: "active",   label: `Aktif (${counts.active})` },
    { key: "overdue",  label: `Terlambat (${counts.overdue})`, color: "text-rose-600" },
    { key: "returned", label: `Selesai (${counts.returned})` },
  ];

  return (
    <AppShell requireRole="librarian">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-start gap-4 justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Sirkulasi Buku</h1>
            <p className="text-slate-500 text-sm mt-1">Proses peminjaman dan pengembalian buku.</p>
          </div>
          <Button variant="primary" onClick={() => setShowLoanModal(true)}>
            <IconPlus className="w-4 h-4" />
            Pinjam Buku
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-slate-100 rounded-xl p-1 w-fit flex-wrap">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={[
                "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150",
                activeTab === tab.key
                  ? "bg-white text-slate-900 shadow-sm"
                  : `text-slate-500 hover:text-slate-700 ${tab.color ?? ""}`,
              ].join(" ")}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative">
          <IconMagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="search"
            placeholder="Cari nama anggota atau judul buku..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200 bg-white text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            aria-label="Cari transaksi"
          />
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50/70 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-100">
                  <th className="text-left px-6 py-3.5 font-medium">Anggota</th>
                  <th className="text-left px-6 py-3.5 font-medium">Buku</th>
                  <th className="text-left px-6 py-3.5 font-medium">Jatuh Tempo</th>
                  <th className="text-left px-6 py-3.5 font-medium">Status</th>
                  <th className="text-left px-6 py-3.5 font-medium">Denda</th>
                  <th className="text-right px-6 py-3.5 font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-20">
                      <div className="flex flex-col items-center gap-3 text-slate-400">
                        <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center">
                          <IconRefresh className="w-6 h-6 text-slate-300" />
                        </div>
                        <p className="text-sm font-medium">Tidak ada transaksi yang cocok.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filtered.map((loan) => {
                    const preview = loan.status !== "returned" ? previewFine(loan.due_date) : null;
                    const badge   = STATUS_BADGE[loan.status] ?? STATUS_BADGE.active;
                    return (
                      <tr key={loan.id} className="hover:bg-slate-50/40 transition-colors">
                        <td className="px-6 py-4 font-medium text-slate-800">{loan.user_name}</td>
                        <td className="px-6 py-4 text-slate-600 max-w-[180px]">
                          <span className="block truncate">{loan.book_title}</span>
                          <span className="text-xs text-slate-400">{formatDate(loan.loan_date)}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`text-sm ${preview && preview.daysLate > 0 ? "text-rose-600 font-medium" : "text-slate-500"}`}>
                            {formatDate(loan.due_date)}
                          </span>
                          {preview && preview.daysLate > 0 && (
                            <span className="flex items-center gap-1 text-xs text-rose-400 mt-0.5">
                              <IconClock className="w-3 h-3" />
                              +{preview.daysLate} hari
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant={badge.variant}>{badge.label}</Badge>
                        </td>
                        <td className="px-6 py-4">
                          {loan.status === "returned" ? (
                            loan.fine_amount > 0 ? (
                              <span className={`font-medium text-sm ${loan.fine_paid ? "text-emerald-600" : "text-rose-500"}`}>
                                {formatRupiah(loan.fine_amount)}
                                {loan.fine_paid && <span className="ml-1 text-xs opacity-70">(Lunas)</span>}
                              </span>
                            ) : <span className="text-slate-300 text-sm">—</span>
                          ) : preview && preview.fine > 0 ? (
                            <span className="text-rose-500 font-medium text-sm">{formatRupiah(preview.fine)}</span>
                          ) : (
                            <span className="text-slate-300 text-sm">—</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex justify-end">
                            {(loan.status === "active" || loan.status === "overdue") && (
                              <Button
                                variant={loan.status === "overdue" ? "danger" : "success"}
                                size="sm"
                                onClick={() => setReturnTarget(loan)}
                              >
                                <IconCheckCircle className="w-3.5 h-3.5" />
                                Kembalikan
                              </Button>
                            )}
                            {loan.status === "returned" && (
                              <span className="text-xs text-slate-400">{loan.return_date ? formatDate(loan.return_date) : "—"}</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal Pinjam */}
      <Modal isOpen={showLoanModal} onClose={() => { setShowLoanModal(false); setLoanUserId(""); setLoanBookId(""); }} title="Proses Peminjaman Baru" size="md">
        <div className="space-y-5">
          <Select label="Anggota" value={loanUserId} onChange={(e) => setLoanUserId(e.target.value)} options={memberOptions} placeholder="Pilih anggota..." required />
          <Select label="Buku" value={loanBookId} onChange={(e) => setLoanBookId(e.target.value)} options={bookOptions} placeholder={availableBooks.length === 0 ? "Tidak ada buku tersedia" : "Pilih buku..."} disabled={availableBooks.length === 0} required />
          <div className="flex items-center gap-2.5 p-3.5 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-500">
            <IconBanknotes className="w-4 h-4 text-slate-400 shrink-0" />
            Durasi: 14 hari · Denda keterlambatan: Rp 2.000/hari
          </div>
          <div className="flex gap-3 justify-end pt-1">
            <Button variant="ghost" onClick={() => setShowLoanModal(false)}>Batal</Button>
            <Button variant="primary" onClick={handleLoan}>Proses Peminjaman</Button>
          </div>
        </div>
      </Modal>

      {/* Modal Pengembalian */}
      <Modal isOpen={!!returnTarget} onClose={() => setReturnTarget(null)} title="Konfirmasi Pengembalian" size="md">
        {returnTarget && (() => {
          const { daysLate, fine } = previewFine(returnTarget.due_date);
          return (
            <div className="space-y-5">
              <div className="bg-slate-50 rounded-xl border border-slate-100 divide-y divide-slate-100 overflow-hidden text-sm">
                {[
                  ["Anggota", returnTarget.user_name],
                  ["Buku", returnTarget.book_title],
                  ["Jatuh Tempo", formatDate(returnTarget.due_date)],
                ].map(([label, val]) => (
                  <div key={label} className="flex justify-between px-4 py-3">
                    <span className="text-slate-500">{label}</span>
                    <span className="font-medium text-slate-800 text-right max-w-[55%]">{val}</span>
                  </div>
                ))}
                <div className="flex justify-between px-4 py-3">
                  <span className="text-slate-500">Keterlambatan</span>
                  <span className={`font-semibold ${daysLate > 0 ? "text-rose-500" : "text-emerald-600"}`}>
                    {daysLate > 0 ? `${daysLate} hari` : "Tepat waktu"}
                  </span>
                </div>
                {fine > 0 && (
                  <>
                    <div className="flex justify-between px-4 py-3 text-xs text-slate-400">
                      <span>Kalkulasi</span>
                      <span>{daysLate} hari × {formatRupiah(FINE_PER_DAY)}</span>
                    </div>
                    <div className="flex justify-between px-4 py-3 bg-rose-50">
                      <span className="font-semibold text-slate-700">Total Denda</span>
                      <span className="font-bold text-rose-500 text-base">{formatRupiah(fine)}</span>
                    </div>
                  </>
                )}
              </div>
              <div className="flex gap-3 justify-end">
                <Button variant="ghost" onClick={() => setReturnTarget(null)}>Batal</Button>
                <Button variant={fine > 0 ? "danger" : "success"} onClick={handleReturn}>
                  {fine > 0 ? (
                    <><IconBanknotes className="w-4 h-4" /> Kembalikan + Tagih Denda</>
                  ) : (
                    <><IconCheckCircle className="w-4 h-4" /> Konfirmasi Pengembalian</>
                  )}
                </Button>
              </div>
            </div>
          );
        })()}
      </Modal>
    </AppShell>
  );
}
