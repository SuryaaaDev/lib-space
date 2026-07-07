// =============================================================================
// LibSpace — Badge Component
// Chip/label status kecil dengan warna semantik.
// =============================================================================

type BadgeVariant =
  | "success"    // emerald — tersedia, selesai
  | "error"      // rose — terlambat, kosong
  | "warning"    // amber — hampir jatuh tempo
  | "info"       // blue — aktif
  | "neutral"    // slate — default
  | "digital"    // indigo — buku digital
  | "physical";  // teal — buku fisik

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  success: "bg-emerald-100 text-emerald-700 border-emerald-200",
  error: "bg-rose-100 text-rose-700 border-rose-200",
  warning: "bg-amber-100 text-amber-700 border-amber-200",
  info: "bg-blue-100 text-blue-700 border-blue-200",
  neutral: "bg-slate-100 text-slate-600 border-slate-200",
  digital: "bg-indigo-100 text-indigo-700 border-indigo-200",
  physical: "bg-teal-100 text-teal-700 border-teal-200",
};

export function Badge({ variant = "neutral", children, className = "" }: BadgeProps) {
  return (
    <span
      className={[
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
        VARIANT_CLASSES[variant],
        className,
      ].join(" ")}
    >
      {children}
    </span>
  );
}
