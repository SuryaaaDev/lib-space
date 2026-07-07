// =============================================================================
// LibSpace — Global Type Definitions
// Semua interface dan type yang digunakan di seluruh aplikasi didefinisikan di sini
// agar konsisten dan mudah di-refactor.
// =============================================================================

// -----------------------------------------------------------------------------
// USER
// -----------------------------------------------------------------------------

/** Role yang tersedia dalam sistem simulasi LibSpace */
export type UserRole = "member" | "librarian";

/** Representasi satu akun pengguna di libspace_users */
export interface User {
  id: string;
  name: string;
  email: string;
  /** Password plain-text untuk simulasi auth client-side (bukan produksi) */
  password: string;
  role: UserRole;
  /** URL avatar (opsional, bisa kosong) */
  avatar_url?: string;
  created_at: string; // ISO 8601
}

// -----------------------------------------------------------------------------
// BOOK
// -----------------------------------------------------------------------------

/**
 * Kategori buku — sekarang dynamic dari libspace_categories.
 * Tetap gunakan string agar kompatibel dengan data yang sudah ada di localStorage.
 */
export type BookCategory = string;

/** Representasi satu entri kategori di libspace_categories */
export interface Category {
  id: string;
  name: string;
  /** Warna aksen untuk badge (opsional, nilai Tailwind color name mis. "violet") */
  color?: string;
  description?: string;
  created_at: string; // ISO 8601
}

/** Tipe medium buku */
export type BookType = "Fisik" | "Digital";

/** Representasi satu entri buku di libspace_books */
export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  category: BookCategory;
  /** Jumlah stok yang tersedia saat ini (sudah dikurangi peminjaman aktif) */
  stock_quantity: number;
  /** Total stok awal / kapasitas maksimum */
  total_stock: number;
  type: BookType;
  cover_url?: string;
  description?: string;
  published_year?: number;
  created_at: string; // ISO 8601
  updated_at: string; // ISO 8601
}

// -----------------------------------------------------------------------------
// LOAN (Sirkulasi / Transaksi Peminjaman)
// -----------------------------------------------------------------------------

/** Status sebuah transaksi peminjaman */
export type LoanStatus = "active" | "returned" | "overdue";

/**
 * Representasi satu transaksi sirkulasi di libspace_loans.
 *
 * Logika denda:
 * - Denda dihitung saat pengembalian: (tanggal_kembali - due_date) × FINE_PER_DAY
 * - Jika kembali tepat waktu atau lebih awal, fine_amount = 0
 */
export interface Loan {
  id: string;
  /** FK ke User.id — anggota yang meminjam */
  user_id: string;
  /** FK ke Book.id — buku yang dipinjam */
  book_id: string;
  /** Nama snapshot user saat peminjaman (untuk tampilan historis) */
  user_name: string;
  /** Judul snapshot buku saat peminjaman (untuk tampilan historis) */
  book_title: string;
  /** Tanggal peminjaman resmi diproses (ISO 8601) */
  loan_date: string;
  /** Tanggal jatuh tempo pengembalian (ISO 8601) */
  due_date: string;
  /** Tanggal aktual pengembalian; null jika belum dikembalikan */
  return_date: string | null;
  status: LoanStatus;
  /**
   * Jumlah denda dalam Rupiah.
   * - 0 jika belum ada denda atau kembali tepat waktu
   * - Dihitung otomatis saat processReturn() dipanggil
   */
  fine_amount: number;
  /** Apakah denda sudah dibayar */
  fine_paid: boolean;
  created_at: string; // ISO 8601
}

// -----------------------------------------------------------------------------
// CONSTANTS
// -----------------------------------------------------------------------------

/** Denda per hari keterlambatan dalam Rupiah */
export const FINE_PER_DAY = 2000;

/** Batas maksimum buku yang boleh dipinjam oleh satu member sekaligus */
export const MAX_LOANS_PER_MEMBER = 3;

/** Durasi peminjaman default dalam hari */
export const DEFAULT_LOAN_DURATION_DAYS = 14;

// -----------------------------------------------------------------------------
// FORM TYPES (untuk controlled forms)
// -----------------------------------------------------------------------------

/** Payload untuk membuat / mengedit buku */
export type BookFormData = Omit<
  Book,
  "id" | "created_at" | "updated_at"
>;

/** Payload untuk proses peminjaman baru */
export interface NewLoanPayload {
  user_id: string;
  book_id: string;
}

// -----------------------------------------------------------------------------
// TOAST / NOTIFICATION
// -----------------------------------------------------------------------------

export type ToastVariant = "success" | "error" | "warning" | "info";

export interface ToastMessage {
  id: string;
  message: string;
  variant: ToastVariant;
}
