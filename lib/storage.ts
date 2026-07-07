// =============================================================================
// LibSpace — LocalStorage Helper & Data Seeding
//
// Semua operasi baca/tulis ke LocalStorage dipusatkan di sini.
// Menggunakan try-catch untuk menangani QuotaExceededError (PRD 5.3).
// =============================================================================

import {
  User,
  Book,
  Loan,
  Category,
  FINE_PER_DAY,
  DEFAULT_LOAN_DURATION_DAYS,
} from "./types";

// -----------------------------------------------------------------------------
// Storage Keys
// -----------------------------------------------------------------------------
export const KEYS = {
  USERS:      "libspace_users",
  BOOKS:      "libspace_books",
  LOANS:      "libspace_loans",
  CATEGORIES: "libspace_categories",
  SESSION:    "libspace_session",
} as const;

// -----------------------------------------------------------------------------
// Generic Get / Set Helpers
// -----------------------------------------------------------------------------

/**
 * Membaca data dari LocalStorage dan mem-parse JSON-nya.
 * Mengembalikan fallback jika key tidak ada atau parsing gagal.
 */
export function lsGet<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    // JSON.parse bisa melempar SyntaxError jika data korup
    console.warn(`[LibSpace] Failed to read "${key}" from localStorage.`);
    return fallback;
  }
}

/**
 * Menulis data ke LocalStorage setelah meng-stringify ke JSON.
 * Membungkus dalam try-catch untuk QuotaExceededError.
 */
export function lsSet<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    if (err instanceof DOMException && err.name === "QuotaExceededError") {
      console.error("[LibSpace] LocalStorage quota exceeded! Backup data now.");
      // Melempar ulang agar UI bisa menampilkan notifikasi ke pengguna
      throw err;
    }
    throw err;
  }
}

/** Menghapus satu key dari LocalStorage */
export function lsRemove(key: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(key);
}

// -----------------------------------------------------------------------------
// Typed Accessors
// -----------------------------------------------------------------------------

export const getUsers = (): User[] => lsGet<User[]>(KEYS.USERS, []);
export const setUsers = (users: User[]): void => lsSet(KEYS.USERS, users);

export const getBooks = (): Book[] => lsGet<Book[]>(KEYS.BOOKS, []);
export const setBooks = (books: Book[]): void => lsSet(KEYS.BOOKS, books);

export const getLoans = (): Loan[] => lsGet<Loan[]>(KEYS.LOANS, []);
export const setLoans = (loans: Loan[]): void => lsSet(KEYS.LOANS, loans);

export const getSessionUserId = (): string | null =>
  lsGet<string | null>(KEYS.SESSION, null);
export const setSessionUserId = (id: string | null): void =>
  lsSet(KEYS.SESSION, id);

export const getCategories = (): Category[] =>
  lsGet<Category[]>(KEYS.CATEGORIES, []);
export const setCategories = (cats: Category[]): void =>
  lsSet(KEYS.CATEGORIES, cats);

// -----------------------------------------------------------------------------
// Seed Data — Kategori
// -----------------------------------------------------------------------------

const SEED_CATEGORIES: Category[] = [
  { id: "cat_01", name: "Fiksi",             color: "violet",  description: "Novel, cerpen, dan karya fiksi sastra.",           created_at: "2026-01-01T08:00:00.000Z" },
  { id: "cat_02", name: "Non-Fiksi",         color: "slate",   description: "Karya faktual, esai, dan laporan.",                created_at: "2026-01-01T08:00:00.000Z" },
  { id: "cat_03", name: "Sains & Teknologi", color: "blue",    description: "Buku ilmu pengetahuan, riset, dan teknologi.",     created_at: "2026-01-01T08:00:00.000Z" },
  { id: "cat_04", name: "Sejarah",           color: "amber",   description: "Sejarah dunia, nasional, dan biografi tokoh.",     created_at: "2026-01-01T08:00:00.000Z" },
  { id: "cat_05", name: "Bisnis",            color: "emerald", description: "Manajemen, keuangan, kewirausahaan, dan karier.",  created_at: "2026-01-01T08:00:00.000Z" },
  { id: "cat_06", name: "Filsafat",          color: "indigo",  description: "Filsafat Barat, Timur, dan etika.",                created_at: "2026-01-01T08:00:00.000Z" },
  { id: "cat_07", name: "Biografi",          color: "rose",    description: "Autobiografi dan biografi tokoh-tokoh dunia.",     created_at: "2026-01-01T08:00:00.000Z" },
  { id: "cat_08", name: "Pendidikan",        color: "sky",     description: "Buku teks, panduan belajar, dan kurikulum.",       created_at: "2026-01-01T08:00:00.000Z" },
  { id: "cat_09", name: "Lainnya",           color: "slate",   description: "Kategori umum untuk buku yang belum diklasifikasi.", created_at: "2026-01-01T08:00:00.000Z" },
];

// -----------------------------------------------------------------------------
// Seed Data Defaults
// Data awal yang di-inject ketika LocalStorage masih kosong (first run).
// -----------------------------------------------------------------------------

const SEED_USERS: User[] = [
  {
    id: "user_librarian_01",
    name: "Dewi Rahayu",
    email: "librarian@libspace.id",
    password: "pustakawan123",
    role: "librarian",
    created_at: "2026-01-01T08:00:00.000Z",
  },
  {
    id: "user_member_01",
    name: "Andi Pratama",
    email: "andi@libspace.id",
    password: "andi123",
    role: "member",
    created_at: "2026-01-05T09:00:00.000Z",
  },
  {
    id: "user_member_02",
    name: "Siti Nurhayati",
    email: "siti@libspace.id",
    password: "siti123",
    role: "member",
    created_at: "2026-01-10T10:00:00.000Z",
  },
  {
    id: "user_member_03",
    name: "Harto Santoso",
    email: "harto@libspace.id",
    password: "harto123",
    role: "member",
    created_at: "2026-01-12T11:00:00.000Z",
  },
];

const SEED_BOOKS: Book[] = [
  {
    id: "book_001",
    title: "Laskar Pelangi",
    author: "Andrea Hirata",
    isbn: "978-979-3062-79-9",
    category: "Fiksi",
    stock_quantity: 3,
    total_stock: 3,
    type: "Fisik",
    // Open Library Covers API — gratis, tidak butuh auth, berdasarkan ISBN
    cover_url: "https://covers.openlibrary.org/b/isbn/9789793062799-L.jpg",
    description:
      "Novel tentang semangat anak-anak Belitung dalam menggapai mimpi meski hidup dalam keterbatasan. Kisah persahabatan, perjuangan, dan harapan yang mengharukan dan menginspirasi jutaan pembaca di seluruh dunia.",
    published_year: 2005,
    created_at: "2026-01-01T08:00:00.000Z",
    updated_at: "2026-01-01T08:00:00.000Z",
  },
  {
    id: "book_002",
    title: "Bumi Manusia",
    author: "Pramoedya Ananta Toer",
    isbn: "978-979-22-4384-5",
    category: "Fiksi",
    stock_quantity: 2,
    total_stock: 2,
    type: "Fisik",
    cover_url: "https://covers.openlibrary.org/b/isbn/9789792243840-L.jpg",
    description:
      "Buku pertama Tetralogi Buru. Kisah Minke, pemuda pribumi terpelajar di era kolonial Belanda, yang jatuh cinta pada Annelies. Novel ini menggugat ketidakadilan kolonialisme dengan kekuatan sastra yang luar biasa.",
    published_year: 1980,
    created_at: "2026-01-01T08:00:00.000Z",
    updated_at: "2026-01-01T08:00:00.000Z",
  },
  {
    id: "book_003",
    title: "Sapiens: A Brief History of Humankind",
    author: "Yuval Noah Harari",
    isbn: "978-0-06-231609-7",
    category: "Sejarah",
    stock_quantity: 4,
    total_stock: 4,
    type: "Fisik",
    cover_url: "https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg",
    description:
      "Sejarah singkat namun mendalam tentang umat manusia dari zaman batu hingga revolusi ilmiah modern. Harari menjawab pertanyaan terbesar: bagaimana Homo sapiens menjadi penguasa planet ini?",
    published_year: 2011,
    created_at: "2026-01-01T08:00:00.000Z",
    updated_at: "2026-01-01T08:00:00.000Z",
  },
  {
    id: "book_004",
    title: "Atomic Habits",
    author: "James Clear",
    isbn: "978-0-7352-1129-7",
    category: "Bisnis",
    stock_quantity: 5,
    total_stock: 5,
    type: "Digital",
    cover_url: "https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg",
    description:
      "Panduan praktis membangun kebiasaan kecil yang menghasilkan dampak luar biasa. James Clear membuktikan bahwa perubahan 1% setiap hari akan menciptakan hasil yang revolusioner dalam jangka panjang.",
    published_year: 2018,
    created_at: "2026-01-01T08:00:00.000Z",
    updated_at: "2026-01-01T08:00:00.000Z",
  },
  {
    id: "book_005",
    title: "Clean Code",
    author: "Robert C. Martin",
    isbn: "978-0-13-235088-4",
    category: "Sains & Teknologi",
    stock_quantity: 2,
    total_stock: 3,
    type: "Fisik",
    cover_url: "https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg",
    description:
      "Panduan definitif menulis kode yang bersih, terbaca, dan mudah di-maintain. Uncle Bob berbagi prinsip, pola, dan praktik terbaik yang digunakan oleh programmer profesional kelas dunia.",
    published_year: 2008,
    created_at: "2026-01-01T08:00:00.000Z",
    updated_at: "2026-01-01T08:00:00.000Z",
  },
  {
    id: "book_006",
    title: "The Psychology of Money",
    author: "Morgan Housel",
    isbn: "978-0-85719-769-9",
    category: "Bisnis",
    stock_quantity: 3,
    total_stock: 3,
    type: "Digital",
    cover_url: "https://covers.openlibrary.org/b/isbn/9780857197689-L.jpg",
    description:
      "19 pelajaran abadi tentang kekayaan, ketamakan, dan kebahagiaan. Housel menunjukkan bahwa pengelolaan keuangan bukan tentang kecerdasan, melainkan tentang perilaku dan cara berpikir kita.",
    published_year: 2020,
    created_at: "2026-01-01T08:00:00.000Z",
    updated_at: "2026-01-01T08:00:00.000Z",
  },
  {
    id: "book_007",
    title: "Filosofi Teras",
    author: "Henry Manampiring",
    isbn: "978-602-03-7816-0",
    category: "Filsafat",
    stock_quantity: 0,
    total_stock: 2,
    type: "Fisik",
    cover_url: "https://covers.openlibrary.org/b/isbn/9786020378169-L.jpg",
    description:
      "Pengantar filsafat Stoa yang ditulis khusus untuk pembaca Indonesia. Manampiring membuktikan bahwa ajaran para filsuf Yunani-Romawi kuno tetap relevan untuk menghadapi kecemasan dan masalah hidup modern.",
    published_year: 2018,
    created_at: "2026-01-01T08:00:00.000Z",
    updated_at: "2026-01-01T08:00:00.000Z",
  },
  {
    id: "book_008",
    title: "Sebuah Seni untuk Bersikap Bodo Amat",
    author: "Mark Manson",
    isbn: "978-602-06-1940-1",
    category: "Non-Fiksi",
    stock_quantity: 1,
    total_stock: 4,
    type: "Fisik",
    cover_url: "https://covers.openlibrary.org/b/isbn/9786020619408-L.jpg",
    description:
      "Pendekatan yang mengejutkan dan counter-intuitive untuk menjalani kehidupan yang baik. Manson berpendapat bahwa kunci kebahagiaan bukan mencari lebih banyak hal positif, tapi belajar memilih hal mana yang penting.",
    published_year: 2016,
    created_at: "2026-01-01T08:00:00.000Z",
    updated_at: "2026-01-01T08:00:00.000Z",
  },
];

/** Tanggal jatuh tempo untuk contoh peminjaman aktif (dalam 5 hari ke depan) */
const activeDueDate = new Date();
activeDueDate.setDate(activeDueDate.getDate() + 5);

/** Tanggal peminjaman yang sudah terlambat untuk demo kalkulasi denda */
const overdueLoanDate = new Date();
overdueLoanDate.setDate(overdueLoanDate.getDate() - 20);
const overdueDueDate = new Date();
overdueDueDate.setDate(overdueDueDate.getDate() - 6); // 6 hari terlambat

const SEED_LOANS: Loan[] = [
  {
    id: "loan_001",
    user_id: "user_member_01",
    book_id: "book_005",
    user_name: "Andi Pratama",
    book_title: "Clean Code",
    loan_date: overdueLoanDate.toISOString(),
    due_date: overdueDueDate.toISOString(),
    return_date: null,
    // Status overdue — stok buku_005 sudah dikurangi di seed (total=3, stock=2)
    status: "overdue",
    fine_amount: 0,
    fine_paid: false,
    created_at: overdueLoanDate.toISOString(),
  },
  {
    id: "loan_002",
    user_id: "user_member_02",
    book_id: "book_007",
    user_name: "Siti Nurhayati",
    book_title: "Filosofi Teras",
    loan_date: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
    due_date: activeDueDate.toISOString(),
    return_date: null,
    // Salah satu dari 2 stok buku_007 sudah habis (stock=0, keduanya dipinjam)
    status: "active",
    fine_amount: 0,
    fine_paid: false,
    created_at: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: "loan_003",
    user_id: "user_member_03",
    book_id: "book_007",
    user_name: "Harto Santoso",
    book_title: "Filosofi Teras",
    loan_date: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
    due_date: activeDueDate.toISOString(),
    return_date: null,
    status: "active",
    fine_amount: 0,
    fine_paid: false,
    created_at: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
  },
];

/**
 * Inisialisasi data default ke LocalStorage jika belum ada.
 * Dipanggil sekali saat aplikasi pertama kali dimuat (dari root layout/provider).
 */
export function initializeStorage(): void {
  if (typeof window === "undefined") return;

  // Hanya seed jika key belum ada sama sekali (fresh install)
  if (!window.localStorage.getItem(KEYS.USERS)) {
    lsSet(KEYS.USERS, SEED_USERS);
  }
  if (!window.localStorage.getItem(KEYS.BOOKS)) {
    lsSet(KEYS.BOOKS, SEED_BOOKS);
  }
  if (!window.localStorage.getItem(KEYS.LOANS)) {
    lsSet(KEYS.LOANS, SEED_LOANS);
  }
  if (!window.localStorage.getItem(KEYS.CATEGORIES)) {
    lsSet(KEYS.CATEGORIES, SEED_CATEGORIES);
  }

  // Migrasi: isi field password untuk user lama yang belum punya password
  const users = getUsers();
  const needsMigration = users.some((u) => !u.password);
  if (needsMigration) {
    const migrated = users.map((u) => {
      if (u.password) return u;
      const seed = SEED_USERS.find((s) => s.id === u.id || s.email === u.email);
      return { ...u, password: seed?.password ?? "libspace123" };
    });
    lsSet(KEYS.USERS, migrated);
  }

  // Migrasi: sinkronisasi user_name di loans dengan nama user terbaru
  const currentUsers = getUsers();
  const loans = getLoans();
  const loansNeedSync = loans.some((loan) => {
    const user = currentUsers.find((u) => u.id === loan.user_id);
    return user && user.name !== loan.user_name;
  });
  if (loansNeedSync) {
    const syncedLoans = loans.map((loan) => {
      const user = currentUsers.find((u) => u.id === loan.user_id);
      return user ? { ...loan, user_name: user.name } : loan;
    });
    lsSet(KEYS.LOANS, syncedLoans);
  }

  // Migrasi: loan yang sudah returned dan punya denda seharusnya fine_paid = true
  const loansAfterSync = getLoans();
  const loansNeedFineMigration = loansAfterSync.some(
    (l) => l.status === "returned" && l.fine_amount > 0 && !l.fine_paid
  );
  if (loansNeedFineMigration) {
    const migratedLoans = loansAfterSync.map((l) =>
      l.status === "returned" && l.fine_amount > 0 && !l.fine_paid
        ? { ...l, fine_paid: true }
        : l
    );
    lsSet(KEYS.LOANS, migratedLoans);
  }
}

// -----------------------------------------------------------------------------
// CRUD Helpers — Books
// -----------------------------------------------------------------------------

/** Menambahkan buku baru ke libspace_books */
export function addBook(book: Book): void {
  const books = getBooks();
  // Pastikan tidak ada ISBN duplikat
  if (books.some((b) => b.isbn === book.isbn)) {
    throw new Error(`Buku dengan ISBN ${book.isbn} sudah ada.`);
  }
  setBooks([...books, book]);
}

/** Memperbarui data buku berdasarkan id — immutable array replacement */
export function updateBook(updatedBook: Book): void {
  const books = getBooks();
  // Gunakan map() untuk mengganti satu item tanpa mutasi langsung
  const next = books.map((b) => (b.id === updatedBook.id ? updatedBook : b));
  setBooks(next);
}

/** Menghapus buku berdasarkan id menggunakan filter() */
export function deleteBook(bookId: string): void {
  const books = getBooks();
  setBooks(books.filter((b) => b.id !== bookId));
}

// -----------------------------------------------------------------------------
// CRUD Helpers — Loans (Sirkulasi)
// -----------------------------------------------------------------------------

/**
 * Memproses peminjaman buku baru.
 *
 * Langkah:
 * 1. Validasi stok buku > 0
 * 2. Validasi user belum mencapai batas MAX_LOANS_PER_MEMBER
 * 3. Kurangi stock_quantity buku
 * 4. Tambahkan entri loan baru
 */
export function processLoan(
  userId: string,
  bookId: string,
  MAX_LOANS: number
): Loan {
  const books = getBooks();
  const loans = getLoans();
  const users = getUsers();

  const book = books.find((b) => b.id === bookId);
  if (!book) throw new Error("Buku tidak ditemukan.");
  if (book.stock_quantity <= 0) throw new Error("Stok buku habis.");

  const user = users.find((u) => u.id === userId);
  if (!user) throw new Error("Pengguna tidak ditemukan.");

  // Hitung peminjaman aktif user (status active atau overdue)
  const activeLoans = loans.filter(
    (l) => l.user_id === userId && (l.status === "active" || l.status === "overdue")
  );
  if (activeLoans.length >= MAX_LOANS) {
    throw new Error(
      `Batas peminjaman maksimal ${MAX_LOANS} buku telah tercapai.`
    );
  }

  // Hitung due_date: hari ini + DEFAULT_LOAN_DURATION_DAYS
  const loanDate = new Date();
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + DEFAULT_LOAN_DURATION_DAYS);

  const newLoan: Loan = {
    id: `loan_${Date.now()}`,
    user_id: userId,
    book_id: bookId,
    user_name: user.name,
    book_title: book.title,
    loan_date: loanDate.toISOString(),
    due_date: dueDate.toISOString(),
    return_date: null,
    status: "active",
    fine_amount: 0,
    fine_paid: false,
    created_at: loanDate.toISOString(),
  };

  // Kurangi stok buku secara immutable
  const updatedBook: Book = {
    ...book,
    stock_quantity: book.stock_quantity - 1,
    updated_at: new Date().toISOString(),
  };

  // Simpan perubahan ke LocalStorage secara atomik
  setBooks(books.map((b) => (b.id === bookId ? updatedBook : b)));
  setLoans([...loans, newLoan]);

  return newLoan;
}

/**
 * Memproses pengembalian buku dan menghitung denda keterlambatan.
 *
 * Logika denda:
 * - Ambil tanggal hari ini (awal hari, tanpa jam)
 * - Ambil due_date (awal hari)
 * - Selisih hari = Math.ceil((today - dueDate) / ms_per_day)
 * - Jika selisih > 0, denda = selisih × FINE_PER_DAY (Rp 2.000/hari)
 * - Jika tepat waktu atau lebih awal, denda = 0
 */
export function processReturn(loanId: string): Loan {
  const loans = getLoans();
  const books = getBooks();

  const loan = loans.find((l) => l.id === loanId);
  if (!loan) throw new Error("Data peminjaman tidak ditemukan.");
  if (loan.return_date) throw new Error("Buku ini sudah dikembalikan.");

  // Normalisasi ke awal hari (midnight) untuk kalkulasi hari yang akurat
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dueDate = new Date(loan.due_date);
  dueDate.setHours(0, 0, 0, 0);

  // Hitung selisih dalam milidetik, konversi ke hari
  const MS_PER_DAY = 1000 * 60 * 60 * 24;
  const diffMs = today.getTime() - dueDate.getTime();
  const daysLate = Math.ceil(diffMs / MS_PER_DAY);

  // Denda hanya dihitung jika lebih dari 0 hari terlambat
  const fineAmount = daysLate > 0 ? daysLate * FINE_PER_DAY : 0;

  const returnDate = new Date();
  const updatedLoan: Loan = {
    ...loan,
    return_date: returnDate.toISOString(),
    status: "returned",
    fine_amount: fineAmount,
    // Denda otomatis dianggap lunas saat buku dikembalikan
    fine_paid: fineAmount > 0,
  };

  // Kembalikan stok buku (tambah 1) secara immutable
  const book = books.find((b) => b.id === loan.book_id);
  if (book) {
    const updatedBook: Book = {
      ...book,
      // Pastikan stok tidak melebihi total_stock
      stock_quantity: Math.min(book.stock_quantity + 1, book.total_stock),
      updated_at: new Date().toISOString(),
    };
    setBooks(books.map((b) => (b.id === loan.book_id ? updatedBook : b)));
  }

  // Update array loans secara immutable dengan map()
  setLoans(loans.map((l) => (l.id === loanId ? updatedLoan : l)));

  return updatedLoan;
}

/**
 * Memperbarui status semua pinjaman yang melewati due_date menjadi "overdue".
 * Dipanggil sekali saat aplikasi dimuat.
 */
export function syncOverdueStatus(): void {
  const loans = getLoans();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const updated = loans.map((loan) => {
    if (loan.status !== "active") return loan;
    const due = new Date(loan.due_date);
    due.setHours(0, 0, 0, 0);
    if (today > due) {
      return { ...loan, status: "overdue" as const };
    }
    return loan;
  });

  setLoans(updated);
}

// -----------------------------------------------------------------------------
// Export CSV
// -----------------------------------------------------------------------------

/**
 * Mengekspor data buku ke format CSV.
 * Kolom: No, Judul, Penulis, ISBN, Kategori, Tipe, Stok Tersedia, Total Stok, Tahun Terbit
 */
export function exportBooksCSV(): string {
  const books = getBooks();
  const headers = ["No", "Judul", "Penulis", "ISBN", "Kategori", "Tipe", "Stok Tersedia", "Total Stok", "Tahun Terbit"];

  const escapeCSV = (value: string | number | undefined): string => {
    const str = String(value ?? "");
    // Bungkus dengan kutip ganda jika mengandung koma, kutip, atau newline
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = books.map((book, i) => [
    i + 1,
    escapeCSV(book.title),
    escapeCSV(book.author),
    escapeCSV(book.isbn),
    escapeCSV(book.category),
    escapeCSV(book.type),
    book.stock_quantity,
    book.total_stock,
    escapeCSV(book.published_year),
  ].join(","));

  return [headers.join(","), ...rows].join("\r\n");
}

// -----------------------------------------------------------------------------
// CRUD Helpers — Categories
// -----------------------------------------------------------------------------

/** Menambahkan kategori baru */
export function addCategory(cat: Category): void {
  const cats = getCategories();
  if (cats.some((c) => c.name.toLowerCase() === cat.name.toLowerCase())) {
    throw new Error(`Kategori "${cat.name}" sudah ada.`);
  }
  setCategories([...cats, cat]);
}

/** Memperbarui kategori berdasarkan id */
export function updateCategory(updated: Category): void {
  const cats = getCategories();
  // Cek duplikat nama (kecuali diri sendiri)
  if (cats.some((c) => c.id !== updated.id && c.name.toLowerCase() === updated.name.toLowerCase())) {
    throw new Error(`Kategori "${updated.name}" sudah ada.`);
  }
  setCategories(cats.map((c) => (c.id === updated.id ? updated : c)));
}

/**
 * Menghapus kategori berdasarkan id.
 * Jika ada buku yang memakai kategori ini, nama kategorinya tetap
 * tersimpan di buku (soft reference — tidak ada FK constraint).
 */
export function deleteCategory(catId: string): void {
  setCategories(getCategories().filter((c) => c.id !== catId));
}

// Re-export tipe yang diperlukan agar bisa diimport langsung dari storage
export type { Loan, Category } from "./types";
