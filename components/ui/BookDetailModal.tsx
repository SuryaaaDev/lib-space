"use client";
// =============================================================================
// LibSpace — Book Detail Modal
// Menampilkan detail lengkap buku: foto besar, deskripsi, info, + tombol pinjam
// =============================================================================

import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Book } from "@/lib/types";
import { useState } from "react";
import {
  IconBook,
  IconTag,
  IconCalendar,
  IconUser,
  IconDocumentText,
  IconWarning,
  IconCheckCircle,
} from "@/components/ui/Icons";

// Warna gradient fallback per kategori ketika tidak ada cover
const CATEGORY_GRADIENT: Record<string, string> = {
  "Fiksi":             "from-violet-500 to-purple-700",
  "Non-Fiksi":         "from-slate-500 to-slate-700",
  "Sains & Teknologi": "from-blue-500 to-cyan-700",
  "Sejarah":           "from-amber-500 to-orange-700",
  "Bisnis":            "from-emerald-500 to-teal-700",
  "Filsafat":          "from-indigo-500 to-blue-700",
  "Biografi":          "from-rose-400 to-pink-600",
  "Pendidikan":        "from-sky-400 to-blue-600",
  "Lainnya":           "from-slate-400 to-slate-600",
};

interface BookDetailModalProps {
  book: Book | null;
  isOpen: boolean;
  onClose: () => void;
  /** Jika ada, tampilkan tombol Pinjam */
  onBorrow?: (book: Book) => void;
  canBorrow?: boolean;
  borrowReason?: string;
  /** Sedang dipinjam oleh user ini */
  alreadyBorrowed?: boolean;
}

/** Komponen cover image dengan fallback gradient + initial */
function CoverImage({
  book,
  size = "lg",
}: {
  book: Book;
  size?: "sm" | "md" | "lg" | "icon";
}) {
  const [imgError, setImgError] = useState(false);
  const gradient =
    CATEGORY_GRADIENT[book.category] ?? "from-slate-500 to-slate-700";

  const sizeClass = {
    sm:   "w-16 h-20",
    md:   "w-24 h-32",
    lg:   "w-full h-full",
    icon: "w-full h-full",
  }[size];

  if (book.cover_url && !imgError) {
    return (
      <img
        src={book.cover_url}
        alt={`Cover ${book.title}`}
        className={`${sizeClass} object-cover`}
        onError={() => setImgError(true)}
        loading="lazy"
      />
    );
  }

  // Fallback: gradient + icon saja (tanpa teks) untuk variant "icon",
  // gradient + judul untuk variant lainnya
  return (
    <div
      className={`${sizeClass} bg-gradient-to-br ${gradient} flex flex-col items-center justify-center gap-2 p-2`}
    >
      <IconBook className={size === "icon" ? "w-5 h-5 text-white/70" : "w-10 h-10 text-white/60"} />
      {size !== "icon" && (
        <p className="text-white/80 text-xs font-medium text-center line-clamp-3 leading-tight">
          {book.title}
        </p>
      )}
    </div>
  );
}

// Re-export agar bisa dipakai di halaman lain
export { CoverImage };

export function BookDetailModal({
  book,
  isOpen,
  onClose,
  onBorrow,
  canBorrow = false,
  borrowReason,
  alreadyBorrowed = false,
}: BookDetailModalProps) {
  if (!book) return null;

  const stockPct =
    book.total_stock > 0 ? book.stock_quantity / book.total_stock : 0;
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
    <Modal isOpen={isOpen} onClose={onClose} title="Detail Buku" size="xl">
      <div className="flex flex-col sm:flex-row gap-6">
        {/* ---- Cover Image Panel ---- */}
        <div className="sm:w-48 shrink-0">
          <div className="w-full aspect-[2/3] sm:w-48 sm:h-72 rounded-xl overflow-hidden shadow-md border border-slate-100 bg-slate-100">
            <CoverImage book={book} size="lg" />
          </div>

          {/* Badges di bawah cover */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            <Badge variant={book.type === "Digital" ? "digital" : "physical"}>
              {book.type}
            </Badge>
            <Badge variant="neutral">{book.category}</Badge>
          </div>
        </div>

        {/* ---- Detail Panel ---- */}
        <div className="flex-1 min-w-0 flex flex-col gap-4">
          {/* Judul & Penulis */}
          <div>
            <h2 className="text-xl font-bold text-slate-900 leading-snug">
              {book.title}
            </h2>
            <div className="flex items-center gap-1.5 mt-1.5">
              <IconUser className="w-3.5 h-3.5 text-slate-400" />
              <p className="text-sm text-slate-500 font-medium">{book.author}</p>
            </div>
          </div>

          {/* Metadata grid */}
          <div className="grid grid-cols-2 gap-2.5 text-sm">
            <MetaItem
              icon={<IconDocumentText className="w-3.5 h-3.5" />}
              label="ISBN"
              value={book.isbn}
              mono
            />
            <MetaItem
              icon={<IconCalendar className="w-3.5 h-3.5" />}
              label="Tahun Terbit"
              value={book.published_year?.toString() ?? "—"}
            />
            <MetaItem
              icon={<IconTag className="w-3.5 h-3.5" />}
              label="Kategori"
              value={book.category}
            />
            <MetaItem
              icon={<IconBook className="w-3.5 h-3.5" />}
              label="Tipe"
              value={book.type}
            />
          </div>

          {/* Deskripsi */}
          {book.description && (
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">
                Sinopsis
              </p>
              <p className="text-sm text-slate-600 leading-relaxed">
                {book.description}
              </p>
            </div>
          )}

          {/* Stok */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-500 font-medium">Ketersediaan Stok</span>
              <span className={`font-bold ${stockColor}`}>
                {book.stock_quantity === 0
                  ? "Habis"
                  : `${book.stock_quantity} dari ${book.total_stock} tersedia`}
              </span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${stockBarColor}`}
                style={{ width: `${Math.max(stockPct * 100, 2)}%` }}
              />
            </div>
          </div>

          {/* Sudah dipinjam indicator */}
          {alreadyBorrowed && (
            <div className="flex items-center gap-2 text-sm text-blue-700 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">
              <IconCheckCircle className="w-4 h-4 shrink-0" />
              Buku ini sedang Anda pinjam.
            </div>
          )}

          {/* Pesan validasi */}
          {borrowReason && !alreadyBorrowed && (
            <div className="flex items-center gap-2 text-sm text-amber-700 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
              <IconWarning className="w-4 h-4 shrink-0" />
              {borrowReason}
            </div>
          )}

          {/* Action buttons */}
          {onBorrow && (
            <div className="flex gap-3 pt-2 mt-auto">
              <Button variant="ghost" onClick={onClose} className="flex-1">
                Tutup
              </Button>
              <Button
                variant="primary"
                disabled={!canBorrow}
                onClick={() => { onBorrow(book); onClose(); }}
                className="flex-1"
              >
                {alreadyBorrowed ? "Sedang Dipinjam" : "Pinjam Buku"}
              </Button>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}

// Helper komponen metadata item
function MetaItem({
  icon,
  label,
  value,
  mono = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100">
      <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
        {icon}
        {label}
      </div>
      <p
        className={`text-sm font-medium text-slate-700 truncate ${
          mono ? "font-mono text-xs" : ""
        }`}
      >
        {value}
      </p>
    </div>
  );
}
