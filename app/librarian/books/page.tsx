"use client";
// =============================================================================
// LibSpace — Halaman Kelola Buku (dengan cover image upload/URL + preview)
// =============================================================================

import { useCallback, useEffect, useRef, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Input, Select, Textarea } from "@/components/ui/FormFields";
import { BookDetailModal, CoverImage } from "@/components/ui/BookDetailModal";
import { useToast } from "@/lib/toast-context";
import {
  addBook, updateBook, deleteBook, getBooks, getCategories, exportBooksCSV,
} from "@/lib/storage";
import { Book, BookFormData, BookType } from "@/lib/types";
import {
  IconPlus, IconPencil, IconTrash, IconArrowDownTray,
  IconMagnifyingGlass, IconBook, IconWarning,
  IconUser, IconDocumentText,
} from "@/components/ui/Icons";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const TYPE_OPTIONS = [
  { value: "Fisik", label: "Fisik" },
  { value: "Digital", label: "Digital" },
];

const DEFAULT_EMPTY_FORM: BookFormData = {
  title: "", author: "", isbn: "", category: "",
  stock_quantity: 1, total_stock: 1, type: "Fisik",
  description: "", published_year: new Date().getFullYear(),
  cover_url: "",
};

// ---------------------------------------------------------------------------
// Cover Preview Component (dipakai di dalam form)
// ---------------------------------------------------------------------------
function CoverPreview({ url }: { url: string }) {
  const [err, setErr] = useState(false);

  if (!url) {
    return (
      <div className="w-full h-full bg-slate-100 flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200">
        <IconBook className="w-8 h-8 text-slate-300" />
        <p className="text-xs text-slate-400">Pratinjau Cover</p>
      </div>
    );
  }

  if (err) {
    return (
      <div className="w-full h-full bg-slate-100 flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-200">
        <IconWarning className="w-6 h-6 text-amber-400" />
        <p className="text-xs text-slate-400">Gambar tidak dapat dimuat</p>
      </div>
    );
  }

  return (
    <img
      src={url}
      alt="Preview cover"
      className="w-full h-full object-cover rounded-xl border border-slate-200"
      onError={() => setErr(true)}
    />
  );
}

// ---------------------------------------------------------------------------
// BookForm — Form CRUD dengan cover image
// ---------------------------------------------------------------------------
function BookForm({
  initial, onSave, onCancel, isEdit, categoryOptions,
}: {
  initial: BookFormData;
  onSave: (d: BookFormData) => void;
  onCancel: () => void;
  isEdit: boolean;
  categoryOptions: { value: string; label: string }[];
}) {
  const [form, setForm] = useState<BookFormData>(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof BookFormData, string>>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const set = (f: keyof BookFormData, v: string | number) =>
    setForm((p) => ({ ...p, [f]: v }));

  // Konversi file gambar ke base64 data URL dan simpan ke cover_url
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      return;
    }
    // Batasi ukuran file max 2MB agar tidak overflow localStorage
    if (file.size > 2 * 1024 * 1024) {
      alert("Ukuran gambar maksimal 2MB. Gunakan URL eksternal untuk gambar yang lebih besar.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      set("cover_url", ev.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const e: Partial<Record<keyof BookFormData, string>> = {};
    if (!form.title.trim())  e.title  = "Judul wajib diisi.";
    if (!form.author.trim()) e.author = "Penulis wajib diisi.";
    if (!form.isbn.trim())   e.isbn   = "ISBN wajib diisi.";
    if (form.stock_quantity < 0) e.stock_quantity = "Stok tidak boleh negatif.";
    if (form.total_stock < 1)    e.total_stock    = "Total stok minimal 1.";
    if (form.stock_quantity > form.total_stock)
      e.stock_quantity = "Stok tidak boleh melebihi total stok.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); if (validate()) onSave(form); }}
      className="space-y-5"
      noValidate
    >
      <div className="flex gap-5">
        {/* Cover preview + upload */}
        <div className="shrink-0 flex flex-col gap-2">
          <div className="w-28 h-40">
            <CoverPreview url={form.cover_url ?? ""} />
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-28 text-xs text-center text-blue-600 hover:text-blue-700 font-medium py-1.5 rounded-lg border border-blue-100 hover:bg-blue-50 transition-colors"
          >
            Upload Foto
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={handleFileChange}
            aria-label="Upload cover buku"
          />
        </div>

        {/* Form fields kanan */}
        <div className="flex-1 space-y-3">
          <Input
            label="Judul Buku"
            value={form.title}
            onChange={(e) => set("title", e.target.value)}
            error={errors.title}
            required
          />
          <Input
            label="Penulis"
            value={form.author}
            onChange={(e) => set("author", e.target.value)}
            error={errors.author}
            required
          />
        </div>
      </div>

      {/* URL cover eksternal */}
      <Input
        label="URL Cover (opsional)"
        type="url"
        value={form.cover_url?.startsWith("data:") ? "" : (form.cover_url ?? "")}
        onChange={(e) => set("cover_url", e.target.value)}
        placeholder="https://covers.openlibrary.org/b/isbn/..."
        hint="Masukkan URL gambar atau upload file di atas (maks 2MB)"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="ISBN"
          value={form.isbn}
          onChange={(e) => set("isbn", e.target.value)}
          error={errors.isbn}
          placeholder="978-xxx-xxx-xxx-x"
          required
        />
        <Input
          label="Tahun Terbit"
          type="number"
          value={form.published_year ?? ""}
          onChange={(e) => set("published_year", Number(e.target.value))}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label="Kategori"
          value={form.category}
          onChange={(e) => set("category", e.target.value)}
          options={categoryOptions}
          placeholder="Pilih kategori..."
          required
        />
        <Select
          label="Tipe"
          value={form.type}
          onChange={(e) => set("type", e.target.value as BookType)}
          options={TYPE_OPTIONS}
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Stok Tersedia"
          type="number"
          min={0}
          value={form.stock_quantity}
          onChange={(e) => set("stock_quantity", Number(e.target.value))}
          error={errors.stock_quantity}
          required
        />
        <Input
          label="Total Stok"
          type="number"
          min={1}
          value={form.total_stock}
          onChange={(e) => set("total_stock", Number(e.target.value))}
          error={errors.total_stock}
          required
        />
      </div>

      <Textarea
        label="Deskripsi / Sinopsis"
        value={form.description ?? ""}
        onChange={(e) => set("description", e.target.value)}
        rows={3}
        placeholder="Ringkasan isi buku..."
      />

      <div className="flex gap-3 justify-end pt-2 border-t border-slate-50">
        <Button type="button" variant="ghost" onClick={onCancel}>Batal</Button>
        <Button type="submit" variant="primary">
          {isEdit ? "Simpan Perubahan" : "Tambah Buku"}
        </Button>
      </div>
    </form>
  );
}

// ---------------------------------------------------------------------------
// Halaman Utama
// ---------------------------------------------------------------------------
export default function BooksPage() {
  const { showToast } = useToast();
  const [books, setBooks] = useState<Book[]>([]);
  const [categoryOptions, setCategoryOptions] = useState<{ value: string; label: string }[]>([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editTarget, setEditTarget] = useState<Book | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Book | null>(null);
  const [detailTarget, setDetailTarget] = useState<Book | null>(null);

  const loadBooks = useCallback(() => {
    setBooks(getBooks());
    // Load kategori dari storage secara dynamic
    const cats = getCategories();
    setCategoryOptions(cats.map((c) => ({ value: c.name, label: c.name })));
  }, []);
  useEffect(() => { loadBooks(); }, [loadBooks]);

  const filtered = books.filter((b) => {
    const q = search.toLowerCase();
    return (
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.isbn.toLowerCase().includes(q)
    );
  });

  const handleAdd = (data: BookFormData) => {
    try {
      const now = new Date().toISOString();
      addBook({ ...data, id: `book_${Date.now()}`, created_at: now, updated_at: now });
      loadBooks(); setShowModal(false);
      showToast(`"${data.title}" berhasil ditambahkan.`, "success");
    } catch (err) { showToast((err as Error).message, "error"); }
  };

  const handleEdit = (data: BookFormData) => {
    if (!editTarget) return;
    try {
      updateBook({ ...editTarget, ...data, updated_at: new Date().toISOString() });
      loadBooks(); setEditTarget(null);
      showToast(`"${data.title}" berhasil diperbarui.`, "success");
    } catch (err) { showToast((err as Error).message, "error"); }
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteBook(deleteTarget.id); loadBooks();
    showToast(`"${deleteTarget.title}" dihapus.`, "info");
    setDeleteTarget(null);
  };

  const handleExport = () => {
    try {
      const blob = new Blob([exportBooksCSV()], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `libspace_buku_${new Date().toISOString().split("T")[0]}.csv`;
      a.click(); URL.revokeObjectURL(url);
      showToast("Data buku berhasil diunduh sebagai CSV.", "success");
    } catch { showToast("Gagal mengekspor data.", "error"); }
  };

  return (
    <AppShell requireRole="librarian">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-start gap-4 justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Kelola Buku</h1>
            <p className="text-slate-500 text-sm mt-1">{books.length} judul terdaftar di inventaris.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={handleExport}>
              <IconArrowDownTray className="w-4 h-4" /> Ekspor CSV
            </Button>
            <Button variant="primary" onClick={() => setShowModal(true)}>
              <IconPlus className="w-4 h-4" /> Tambah Buku
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <IconMagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="search"
            placeholder="Cari judul, penulis, atau ISBN..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200 bg-white text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            aria-label="Cari buku"
          />
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50/70 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-100">
                  <th className="px-4 py-3.5 font-medium w-14"></th>
                  <th className="text-left px-6 py-3.5 font-medium">Judul / Penulis</th>
                  <th className="text-left px-6 py-3.5 font-medium hidden md:table-cell">ISBN</th>
                  <th className="text-left px-6 py-3.5 font-medium hidden lg:table-cell">Kategori</th>
                  <th className="text-left px-6 py-3.5 font-medium hidden lg:table-cell">Tipe</th>
                  <th className="text-left px-6 py-3.5 font-medium">Stok</th>
                  <th className="text-right px-6 py-3.5 font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-20">
                      <div className="flex flex-col items-center gap-3 text-slate-400">
                        <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center">
                          <IconBook className="w-6 h-6 text-slate-300" />
                        </div>
                        <p className="text-sm font-medium">
                          {search ? `Tidak ada buku yang cocok dengan "${search}"` : "Belum ada buku."}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filtered.map((book) => (
                    <tr key={book.id} className="hover:bg-slate-50/40 transition-colors">
                      {/* Thumbnail cover */}
                      <td className="px-4 py-3 w-14">
                        <div className="flex items-center justify-center">
                          <button
                            onClick={() => setDetailTarget(book)}
                            className="w-10 h-14 rounded-lg overflow-hidden border border-slate-100 shadow-sm block hover:scale-105 transition-transform"
                            aria-label={`Lihat detail ${book.title}`}
                          >
                            <CoverImage book={book} size="icon" />
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-3">
                        <button
                          onClick={() => setDetailTarget(book)}
                          className="text-left hover:text-blue-600 transition-colors"
                        >
                          <p className="font-semibold text-slate-900 leading-tight line-clamp-1">{book.title}</p>
                          <div className="flex items-center gap-1 mt-0.5">
                            <IconUser className="w-3 h-3 text-slate-400" />
                            <p className="text-slate-400 text-xs">{book.author}</p>
                          </div>
                          {book.description && (
                            <p className="text-slate-400 text-xs mt-1 line-clamp-1 max-w-xs">{book.description}</p>
                          )}
                        </button>
                      </td>
                      <td className="px-6 py-3 font-mono text-xs text-slate-400 hidden md:table-cell">{book.isbn}</td>
                      <td className="px-6 py-3 hidden lg:table-cell">
                        <Badge variant="neutral">{book.category}</Badge>
                      </td>
                      <td className="px-6 py-3 hidden lg:table-cell">
                        <Badge variant={book.type === "Digital" ? "digital" : "physical"}>{book.type}</Badge>
                      </td>
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-1.5">
                          <span className={`font-semibold text-sm ${
                            book.stock_quantity === 0 ? "text-rose-500" :
                            book.stock_quantity === 1 ? "text-amber-500" : "text-emerald-600"
                          }`}>
                            {book.stock_quantity}
                          </span>
                          <span className="text-slate-300 text-xs">/ {book.total_stock}</span>
                          {book.stock_quantity === 0 && <IconWarning className="w-3.5 h-3.5 text-rose-400" />}
                        </div>
                      </td>
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-1 justify-end">
                          <button
                            onClick={() => setDetailTarget(book)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                            aria-label="Lihat detail"
                          >
                            <IconDocumentText className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setEditTarget(book)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                            aria-label="Edit buku"
                          >
                            <IconPencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(book)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            aria-label="Hapus buku"
                          >
                            <IconTrash className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal Tambah */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Tambah Buku Baru" size="xl">
        <BookForm
          initial={{ ...DEFAULT_EMPTY_FORM, category: categoryOptions[0]?.value ?? "" }}
          onSave={handleAdd}
          onCancel={() => setShowModal(false)}
          isEdit={false}
          categoryOptions={categoryOptions}
        />
      </Modal>

      {/* Modal Edit */}
      <Modal isOpen={!!editTarget} onClose={() => setEditTarget(null)} title="Edit Buku" size="xl">
        {editTarget && (
          <BookForm
            initial={{
              title: editTarget.title,
              author: editTarget.author,
              isbn: editTarget.isbn,
              category: editTarget.category,
              stock_quantity: editTarget.stock_quantity,
              total_stock: editTarget.total_stock,
              type: editTarget.type,
              description: editTarget.description,
              published_year: editTarget.published_year,
              cover_url: editTarget.cover_url,
            }}
            onSave={handleEdit}
            onCancel={() => setEditTarget(null)}
            isEdit
            categoryOptions={categoryOptions}
          />
        )}
      </Modal>

      {/* Modal Hapus */}
      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Hapus Buku" size="sm">
        {deleteTarget && (
          <div className="space-y-5">
            <div className="flex gap-4">
              {/* Icon buku di konfirmasi hapus */}
              <div className="w-14 h-20 rounded-lg bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center">
                <IconBook className="w-7 h-7 text-slate-400" />
              </div>
              <div className="flex items-start gap-3 flex-1 bg-rose-50 rounded-xl p-3 border border-rose-100">
                <IconWarning className="w-5 h-5 text-rose-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-rose-800">Konfirmasi Penghapusan</p>
                  <p className="text-sm text-rose-600 mt-1">
                    Buku <span className="font-medium">"{deleteTarget.title}"</span> akan dihapus secara permanen.
                  </p>
                </div>
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <Button variant="ghost" onClick={() => setDeleteTarget(null)}>Batal</Button>
              <Button variant="danger" onClick={handleDelete}>
                <IconTrash className="w-4 h-4" /> Hapus Buku
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Detail */}
      <BookDetailModal
        book={detailTarget}
        isOpen={!!detailTarget}
        onClose={() => setDetailTarget(null)}
      />
    </AppShell>
  );
}
