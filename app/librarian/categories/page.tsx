"use client";
// =============================================================================
// LibSpace — Halaman Kelola Kategori (Pustakawan)
// CRUD kategori buku yang tersimpan di libspace_categories localStorage
// =============================================================================

import { useCallback, useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input, Textarea } from "@/components/ui/FormFields";
import { useToast } from "@/lib/toast-context";
import {
  getCategories,
  addCategory,
  updateCategory,
  deleteCategory,
  getBooks,
} from "@/lib/storage";
import { Category } from "@/lib/types";
import {
  IconPlus,
  IconPencil,
  IconTrash,
  IconTag,
  IconBook,
  IconWarning,
} from "@/components/ui/Icons";

// ---------------------------------------------------------------------------
// Warna pilihan untuk kategori
// ---------------------------------------------------------------------------
const COLOR_OPTIONS: { value: string; label: string; bg: string; text: string }[] = [
  { value: "violet",  label: "Violet",  bg: "bg-violet-100",  text: "text-violet-700"  },
  { value: "blue",    label: "Blue",    bg: "bg-blue-100",    text: "text-blue-700"    },
  { value: "emerald", label: "Emerald", bg: "bg-emerald-100", text: "text-emerald-700" },
  { value: "amber",   label: "Amber",   bg: "bg-amber-100",   text: "text-amber-700"   },
  { value: "rose",    label: "Rose",    bg: "bg-rose-100",    text: "text-rose-700"    },
  { value: "indigo",  label: "Indigo",  bg: "bg-indigo-100",  text: "text-indigo-700"  },
  { value: "sky",     label: "Sky",     bg: "bg-sky-100",     text: "text-sky-700"     },
  { value: "teal",    label: "Teal",    bg: "bg-teal-100",    text: "text-teal-700"    },
  { value: "slate",   label: "Slate",   bg: "bg-slate-100",   text: "text-slate-700"   },
];

function getColorClasses(color?: string) {
  return (
    COLOR_OPTIONS.find((c) => c.value === color) ??
    COLOR_OPTIONS[COLOR_OPTIONS.length - 1]
  );
}

// ---------------------------------------------------------------------------
// Category Badge
// ---------------------------------------------------------------------------
function CategoryBadge({ category }: { category: Category }) {
  const cls = getColorClasses(category.color);
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${cls.bg} ${cls.text}`}>
      <IconTag className="w-3.5 h-3.5" />
      {category.name}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Form Kategori
// ---------------------------------------------------------------------------
interface CategoryFormData {
  name: string;
  color: string;
  description: string;
}

const EMPTY_FORM: CategoryFormData = { name: "", color: "slate", description: "" };

function CategoryForm({
  initial,
  onSave,
  onCancel,
  isEdit,
}: {
  initial: CategoryFormData;
  onSave: (d: CategoryFormData) => void;
  onCancel: () => void;
  isEdit: boolean;
}) {
  const [form, setForm] = useState<CategoryFormData>(initial);
  const [error, setError] = useState("");

  const set = (f: keyof CategoryFormData, v: string) =>
    setForm((p) => ({ ...p, [f]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) { setError("Nama kategori wajib diisi."); return; }
    setError("");
    onSave(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Input
        label="Nama Kategori"
        value={form.name}
        onChange={(e) => { set("name", e.target.value); setError(""); }}
        error={error}
        placeholder="cth. Komik, Manga, Religi..."
        required
        autoFocus
      />

      {/* Color picker */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-slate-700">Warna Badge</label>
        <div className="flex flex-wrap gap-2">
          {COLOR_OPTIONS.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => set("color", c.value)}
              className={[
                "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all border-2",
                c.bg, c.text,
                form.color === c.value
                  ? "border-slate-400 scale-105 shadow-sm"
                  : "border-transparent hover:border-slate-200",
              ].join(" ")}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Preview */}
      <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
        <span className="text-xs text-slate-400 font-medium">Pratinjau:</span>
        <CategoryBadge category={{ id: "preview", name: form.name || "Nama Kategori", color: form.color, created_at: "" }} />
      </div>

      <Textarea
        label="Deskripsi (opsional)"
        value={form.description}
        onChange={(e) => set("description", e.target.value)}
        placeholder="Deskripsi singkat tentang kategori ini..."
        rows={2}
      />

      <div className="flex gap-3 justify-end pt-2 border-t border-slate-50">
        <Button type="button" variant="ghost" onClick={onCancel}>Batal</Button>
        <Button type="submit" variant="primary">
          {isEdit ? "Simpan Perubahan" : "Tambah Kategori"}
        </Button>
      </div>
    </form>
  );
}

// ---------------------------------------------------------------------------
// Halaman Utama
// ---------------------------------------------------------------------------
export default function CategoriesPage() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [bookCounts, setBookCounts] = useState<Record<string, number>>({});
  const [showModal, setShowModal] = useState(false);
  const [editTarget, setEditTarget] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);

  const loadData = useCallback(() => {
    const cats = getCategories();
    setCategories(cats);

    // Hitung jumlah buku per kategori
    const books = getBooks();
    const counts: Record<string, number> = {};
    cats.forEach((c) => {
      counts[c.name] = books.filter((b) => b.category === c.name).length;
    });
    setBookCounts(counts);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const handleAdd = (data: CategoryFormData) => {
    try {
      addCategory({
        id: `cat_${Date.now()}`,
        name: data.name.trim(),
        color: data.color,
        description: data.description.trim() || undefined,
        created_at: new Date().toISOString(),
      });
      loadData();
      setShowModal(false);
      showToast(`Kategori "${data.name}" berhasil ditambahkan.`, "success");
    } catch (err) { showToast((err as Error).message, "error"); }
  };

  const handleEdit = (data: CategoryFormData) => {
    if (!editTarget) return;
    try {
      updateCategory({
        ...editTarget,
        name: data.name.trim(),
        color: data.color,
        description: data.description.trim() || undefined,
      });
      loadData();
      setEditTarget(null);
      showToast(`Kategori "${data.name}" berhasil diperbarui.`, "success");
    } catch (err) { showToast((err as Error).message, "error"); }
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    const count = bookCounts[deleteTarget.name] ?? 0;
    deleteCategory(deleteTarget.id);
    loadData();
    setDeleteTarget(null);
    showToast(
      count > 0
        ? `Kategori "${deleteTarget.name}" dihapus. ${count} buku masih menggunakan nama kategori ini.`
        : `Kategori "${deleteTarget.name}" dihapus.`,
      "info"
    );
  };

  return (
    <AppShell requireRole="librarian">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-start gap-4 justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Kelola Kategori</h1>
            <p className="text-slate-500 text-sm mt-1">
              {categories.length} kategori terdaftar.
            </p>
          </div>
          <Button variant="primary" onClick={() => setShowModal(true)}>
            <IconPlus className="w-4 h-4" />
            Tambah Kategori
          </Button>
        </div>

        {/* Grid Kategori */}
        {categories.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-24 text-slate-400">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center">
              <IconTag className="w-8 h-8 text-slate-300" />
            </div>
            <div className="text-center">
              <p className="text-base font-medium text-slate-500">Belum ada kategori.</p>
              <p className="text-sm mt-1">Tambahkan kategori untuk mengorganisir koleksi buku.</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((cat) => {
              const cls = getColorClasses(cat.color);
              const count = bookCounts[cat.name] ?? 0;
              return (
                <div
                  key={cat.id}
                  className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden animate-fade-in"
                >
                  {/* Accent bar */}
                  <div className={`h-1.5 w-full ${cls.bg}`} />

                  <div className="p-5 space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3">
                      <CategoryBadge category={cat} />
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => setEditTarget(cat)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                          aria-label="Edit kategori"
                        >
                          <IconPencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(cat)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          aria-label="Hapus kategori"
                        >
                          <IconTrash className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Deskripsi */}
                    {cat.description ? (
                      <p className="text-sm text-slate-500 leading-relaxed line-clamp-2">
                        {cat.description}
                      </p>
                    ) : (
                      <p className="text-sm text-slate-300 italic">Tidak ada deskripsi.</p>
                    )}

                    {/* Jumlah buku */}
                    <div className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm ${cls.bg}`}>
                      <IconBook className={`w-4 h-4 ${cls.text}`} />
                      <span className={`font-medium ${cls.text}`}>
                        {count} buku
                      </span>
                      <span className={`text-xs opacity-70 ${cls.text}`}>
                        dalam kategori ini
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Tambah */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Tambah Kategori Baru" size="md">
        <CategoryForm
          initial={EMPTY_FORM}
          onSave={handleAdd}
          onCancel={() => setShowModal(false)}
          isEdit={false}
        />
      </Modal>

      {/* Modal Edit */}
      <Modal isOpen={!!editTarget} onClose={() => setEditTarget(null)} title="Edit Kategori" size="md">
        {editTarget && (
          <CategoryForm
            initial={{
              name: editTarget.name,
              color: editTarget.color ?? "slate",
              description: editTarget.description ?? "",
            }}
            onSave={handleEdit}
            onCancel={() => setEditTarget(null)}
            isEdit
          />
        )}
      </Modal>

      {/* Modal Hapus */}
      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Hapus Kategori" size="sm">
        {deleteTarget && (
          <div className="space-y-5">
            <div className="flex items-start gap-4 p-4 bg-rose-50 rounded-xl border border-rose-100">
              <div className="w-9 h-9 rounded-full bg-rose-100 flex items-center justify-center shrink-0">
                <IconWarning className="w-5 h-5 text-rose-500" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-rose-800">Konfirmasi Penghapusan</p>
                <p className="text-sm text-rose-600">
                  Kategori <span className="font-medium">"{deleteTarget.name}"</span> akan dihapus.
                </p>
                {(bookCounts[deleteTarget.name] ?? 0) > 0 && (
                  <p className="text-xs text-rose-500 mt-1">
                    <span className="font-semibold">{bookCounts[deleteTarget.name]} buku</span> masih menggunakan kategori ini. Data buku tidak akan terpengaruh.
                  </p>
                )}
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <Button variant="ghost" onClick={() => setDeleteTarget(null)}>Batal</Button>
              <Button variant="danger" onClick={handleDelete}>
                <IconTrash className="w-4 h-4" />
                Hapus Kategori
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </AppShell>
  );
}
