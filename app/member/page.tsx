"use client";
// =============================================================================
// LibSpace — Katalog Buku (Member) — dengan cover image + detail modal
// =============================================================================

import { useCallback, useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { BookDetailModal, CoverImage } from "@/components/ui/BookDetailModal";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/lib/toast-context";
import { getBooks, getLoans, processLoan } from "@/lib/storage";
import { Book, Loan, MAX_LOANS_PER_MEMBER } from "@/lib/types";
import {
  IconMagnifyingGlass,
  IconBook,
  IconFilter,
  IconWarning,
  IconCheckCircle,
  IconInfo,
} from "@/components/ui/Icons";

// ---------------------------------------------------------------------------
// Book Card Component
// ---------------------------------------------------------------------------
function BookCard({
  book,
  onBorrow,
  canBorrow,
  reason,
  alreadyBorrowed,
  onViewDetail,
}: {
  book: Book;
  onBorrow: (book: Book) => void;
  canBorrow: boolean;
  reason?: string;
  alreadyBorrowed?: boolean;
  onViewDetail: (book: Book) => void;
}) {
  const stockPct = book.total_stock > 0 ? book.stock_quantity / book.total_stock : 0;
  const stockColor =
    book.stock_quantity === 0
      ? "text-rose-500"
      : book.stock_quantity === 1
      ? "text-amber-500"
      : "text-emerald-600";
  const stockBarColor =
    book.stock_quantity === 0
      ? "bg-rose-300"
      : stockPct < 0.4
      ? "bg-amber-300"
      : "bg-emerald-400";

  return (
    <article className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col overflow-hidden animate-fade-in group">
      {/* ---- Cover Image (klik untuk detail) ---- */}
      <button
        onClick={() => onViewDetail(book)}
        className="relative w-full aspect-[2/3] bg-slate-100 overflow-hidden focus:outline-none"
        aria-label={`Lihat detail ${book.title}`}
      >
        <CoverImage book={book} size="lg" />
        {/* Hover overlay */}
        <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/20 transition-colors duration-200 flex items-center justify-center">
          <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 backdrop-blur-sm text-slate-700 text-xs font-semibold px-3 py-1.5 rounded-full shadow">
            Lihat Detail
          </span>
        </div>
        {/* Stock badge overlay */}
        {book.stock_quantity === 0 && (
          <div className="absolute top-2 right-2 bg-rose-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
            Habis
          </div>
        )}
        {alreadyBorrowed && (
          <div className="absolute top-2 right-2 bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
            <IconCheckCircle className="w-3 h-3" />
            Dipinjam
          </div>
        )}
      </button>

      {/* ---- Card Body ---- */}
      <div className="p-4 flex flex-col gap-3 flex-1">
        {/* Judul & Penulis */}
        <div>
          <button
            onClick={() => onViewDetail(book)}
            className="text-left hover:text-blue-600 transition-colors"
          >
            <h3 className="font-semibold text-slate-900 text-sm leading-snug line-clamp-2">
              {book.title}
            </h3>
          </button>
          <p className="text-xs text-slate-500 mt-0.5">{book.author}</p>
        </div>

        {/* Badges */}
        <div className="flex flex-wrap gap-1.5">
          <Badge variant={book.type === "Digital" ? "digital" : "physical"}>
            {book.type}
          </Badge>
          <Badge variant="neutral">{book.category}</Badge>
        </div>

        {/* Deskripsi singkat */}
        {book.description && (
          <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
            {book.description}
          </p>
        )}

        {/* Stock bar */}
        <div className="space-y-1 mt-auto">
          <div className="flex justify-between items-center">
            <span className="text-xs text-slate-400">Stok</span>
            <span className={`text-xs font-semibold ${stockColor}`}>
              {book.stock_quantity === 0 ? "Habis" : `${book.stock_quantity}/${book.total_stock}`}
            </span>
          </div>
          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${stockBarColor}`}
              style={{ width: `${Math.max(stockPct * 100, 2)}%` }}
            />
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onViewDetail(book)}
            className="flex-1"
          >
            <IconInfo className="w-3.5 h-3.5" />
            Detail
          </Button>
          <Button
            variant={canBorrow ? "primary" : "secondary"}
            size="sm"
            disabled={!canBorrow}
            onClick={() => onBorrow(book)}
            className="flex-1"
            title={reason}
          >
            {book.stock_quantity === 0
              ? "Habis"
              : alreadyBorrowed
              ? "Dipinjam"
              : !canBorrow
              ? "Penuh"
              : "Pinjam"}
          </Button>
        </div>
      </div>
    </article>
  );
}

// ---------------------------------------------------------------------------
// Halaman Utama
// ---------------------------------------------------------------------------
export default function MemberCatalogPage() {
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const [books, setBooks] = useState<Book[]>([]);
  const [activeLoans, setActiveLoans] = useState<Loan[]>([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Semua");
  const [typeFilter, setTypeFilter] = useState("Semua");

  // Detail modal state
  const [detailBook, setDetailBook] = useState<Book | null>(null);

  const loadData = useCallback(() => {
    setBooks(getBooks());
    if (!currentUser) return;
    const loans = getLoans();
    setActiveLoans(
      loans.filter(
        (l) =>
          l.user_id === currentUser.id &&
          (l.status === "active" || l.status === "overdue")
      )
    );
  }, [currentUser]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const categories = [
    "Semua",
    ...Array.from(new Set(books.map((b) => b.category))),
  ];

  // Real-time filter: judul, penulis, ISBN
  const filtered = books.filter((b) => {
    const q = search.toLowerCase();
    const ms =
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.isbn.toLowerCase().includes(q);
    const mc = categoryFilter === "Semua" || b.category === categoryFilter;
    const mt = typeFilter === "Semua" || b.type === typeFilter;
    return ms && mc && mt;
  });

  const atMaxLoans = activeLoans.length >= MAX_LOANS_PER_MEMBER;
  const borrowedIds = new Set(activeLoans.map((l) => l.book_id));

  const getBorrowReason = (book: Book): string | undefined => {
    if (book.stock_quantity === 0) return "Stok habis.";
    if (borrowedIds.has(book.id)) return "Sedang Anda pinjam.";
    if (atMaxLoans) return `Batas ${MAX_LOANS_PER_MEMBER} buku telah tercapai.`;
  };

  const handleBorrow = (book: Book) => {
    if (!currentUser) return;
    try {
      processLoan(currentUser.id, book.id, MAX_LOANS_PER_MEMBER);
      loadData();
      showToast(`"${book.title}" berhasil dipinjam! Tenggat 14 hari.`, "success");
    } catch (err) {
      showToast((err as Error).message, "error");
    }
  };

  // Buku yang sedang ditampilkan di detail
  const detailReason = detailBook ? getBorrowReason(detailBook) : undefined;
  const detailCanBorrow = detailBook ? !getBorrowReason(detailBook) : false;
  const detailAlreadyBorrowed = detailBook
    ? borrowedIds.has(detailBook.id)
    : false;

  return (
    <AppShell requireRole="member">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Katalog Buku
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              {filtered.length} buku tersedia
              {activeLoans.length > 0 && (
                <span
                  className={`ml-2 font-medium ${
                    atMaxLoans ? "text-rose-500" : "text-blue-600"
                  }`}
                >
                  · {activeLoans.length}/{MAX_LOANS_PER_MEMBER} dipinjam
                </span>
              )}
            </p>
          </div>
          {atMaxLoans && (
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 text-sm px-4 py-2 rounded-xl">
              <IconWarning className="w-4 h-4 shrink-0" />
              Batas maksimal peminjaman tercapai
            </div>
          )}
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[200px]">
            <IconMagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="search"
              placeholder="Cari judul, penulis, ISBN..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200 bg-white text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              aria-label="Cari buku"
            />
          </div>
          <div className="flex items-center gap-2">
            <IconFilter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
              aria-label="Filter kategori"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
              aria-label="Filter tipe"
            >
              {["Semua", "Fisik", "Digital"].map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Grid Buku */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-24 text-slate-400">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center">
              <IconBook className="w-8 h-8 text-slate-300" />
            </div>
            <div className="text-center">
              <p className="text-base font-medium text-slate-500">
                Buku tidak ditemukan
              </p>
              <p className="text-sm mt-1">
                Coba kata kunci lain atau ubah filter pencarian.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 stagger">
            {filtered.map((book) => {
              const reason = getBorrowReason(book);
              return (
                <BookCard
                  key={book.id}
                  book={book}
                  canBorrow={!reason}
                  reason={reason}
                  alreadyBorrowed={borrowedIds.has(book.id)}
                  onBorrow={handleBorrow}
                  onViewDetail={setDetailBook}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      <BookDetailModal
        book={detailBook}
        isOpen={!!detailBook}
        onClose={() => setDetailBook(null)}
        onBorrow={handleBorrow}
        canBorrow={detailCanBorrow}
        borrowReason={detailReason}
        alreadyBorrowed={detailAlreadyBorrowed}
      />
    </AppShell>
  );
}
