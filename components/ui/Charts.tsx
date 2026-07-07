"use client";
// =============================================================================
// LibSpace — Dashboard Charts
// Grafik interaktif menggunakan Recharts v3:
// 1. BarChart — Peminjaman per bulan (6 bulan terakhir)
// 2. PieChart — Distribusi buku per kategori
// 3. PieChart — Status peminjaman (aktif/terlambat/selesai)
// Semua komponen adalah Client Components karena Recharts butuh browser API.
// =============================================================================

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

// ---------------------------------------------------------------------------
// Warna palette sesuai DESIGN.md
// ---------------------------------------------------------------------------
const COLORS = {
  brand:   "#2563EB",
  success: "#10B981",
  warning: "#F59E0B",
  danger:  "#EF4444",
  slate:   "#64748B",
  indigo:  "#6366F1",
  teal:    "#14B8A6",
  pink:    "#EC4899",
  orange:  "#F97316",
};

const PIE_COLORS = [
  COLORS.brand,
  COLORS.success,
  COLORS.warning,
  COLORS.danger,
  COLORS.indigo,
  COLORS.teal,
  COLORS.pink,
  COLORS.orange,
  COLORS.slate,
];

// ---------------------------------------------------------------------------
// Custom Tooltip style
// ---------------------------------------------------------------------------
function CustomBarTooltip({ active, payload, label }: {
  active?: boolean;
  payload?: { value: number; name: string }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-100 rounded-xl shadow-lg px-4 py-3 text-sm">
      <p className="font-semibold text-slate-700 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-slate-500">
          <span className="font-medium text-slate-800">{p.value}</span> {p.name}
        </p>
      ))}
    </div>
  );
}

function CustomPieTooltip({ active, payload }: {
  active?: boolean;
  payload?: { name: string; value: number; payload: { percent: number } }[];
}) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div className="bg-white border border-slate-100 rounded-xl shadow-lg px-4 py-3 text-sm">
      <p className="font-semibold text-slate-700">{item.name}</p>
      <p className="text-slate-500 mt-0.5">
        <span className="font-medium text-slate-800">{item.value}</span> buku{" "}
        <span className="text-slate-400">({(item.payload.percent * 100).toFixed(1)}%)</span>
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 1. Bar Chart — Aktivitas Peminjaman 6 Bulan Terakhir
// ---------------------------------------------------------------------------
export interface MonthlyLoanData {
  month: string;
  dipinjam: number;
  dikembalikan: number;
}

export function LoanActivityChart({ data }: { data: MonthlyLoanData[] }) {
  if (data.length === 0) {
    return <ChartEmptyState message="Belum ada data peminjaman." />;
  }
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} barGap={4} barCategoryGap="30%">
        <XAxis
          dataKey="month"
          tick={{ fontSize: 11, fill: "#94a3b8" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: "#94a3b8" }}
          axisLine={false}
          tickLine={false}
          width={28}
          allowDecimals={false}
        />
        <Tooltip content={<CustomBarTooltip />} cursor={{ fill: "#f1f5f9" }} />
        <Bar dataKey="dipinjam" name="Dipinjam" fill={COLORS.brand} radius={[4, 4, 0, 0]} />
        <Bar dataKey="dikembalikan" name="Dikembalikan" fill={COLORS.success} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

// ---------------------------------------------------------------------------
// 2. Pie Chart — Distribusi Buku per Kategori
// ---------------------------------------------------------------------------
export interface CategoryData {
  name: string;
  value: number;
}

export function CategoryDistributionChart({ data }: { data: CategoryData[] }) {
  if (data.length === 0) {
    return <ChartEmptyState message="Belum ada data buku." />;
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={85}
          paddingAngle={2}
          dataKey="value"
        >
          {data.map((_, index) => (
            <Cell
              key={`cell-${index}`}
              fill={PIE_COLORS[index % PIE_COLORS.length]}
              stroke="none"
            />
          ))}
        </Pie>
        <Tooltip content={<CustomPieTooltip />} />
        <Legend
          iconType="circle"
          iconSize={8}
          formatter={(value: string) => (
            <span style={{ fontSize: 11, color: "#64748b" }}>{value}</span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

// ---------------------------------------------------------------------------
// 3. Pie Chart — Status Peminjaman
// ---------------------------------------------------------------------------
export interface LoanStatusData {
  name: string;
  value: number;
  color: string;
}

export function LoanStatusChart({ data }: { data: LoanStatusData[] }) {
  const total = data.reduce((s, d) => s + d.value, 0);

  if (total === 0) {
    return <ChartEmptyState message="Belum ada data sirkulasi." />;
  }

  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={85}
            paddingAngle={2}
            dataKey="value"
            startAngle={90}
            endAngle={-270}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
            ))}
          </Pie>
          <Tooltip content={<CustomPieTooltip />} />
        </PieChart>
      </ResponsiveContainer>

      {/* Total di tengah donut */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="text-center">
          <p className="text-2xl font-bold text-slate-900">{total}</p>
          <p className="text-xs text-slate-400">total</p>
        </div>
      </div>

      {/* Legend manual di bawah */}
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1.5 mt-2">
        {data.map((d) => (
          <div key={d.name} className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
            <span className="text-xs text-slate-500">{d.name}</span>
            <span className="text-xs font-semibold text-slate-700">{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Empty state helper
// ---------------------------------------------------------------------------
function ChartEmptyState({ message }: { message: string }) {
  return (
    <div className="flex items-center justify-center h-[220px] text-slate-400 text-sm">
      {message}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Chart Legend untuk Bar Chart
// ---------------------------------------------------------------------------
export function BarChartLegend() {
  return (
    <div className="flex items-center gap-4 text-xs text-slate-500">
      <div className="flex items-center gap-1.5">
        <div className="w-3 h-3 rounded-sm bg-blue-600" />
        <span>Dipinjam</span>
      </div>
      <div className="flex items-center gap-1.5">
        <div className="w-3 h-3 rounded-sm bg-emerald-500" />
        <span>Dikembalikan</span>
      </div>
    </div>
  );
}
