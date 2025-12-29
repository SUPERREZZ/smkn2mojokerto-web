// src/app/(protected)/staff/keuangan/dashboard/page.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  useRingkasanTagihan,
  useTagihanList,
  formatCurrency,
  formatMonthYear,
} from "@/features/keuangan/api";

const STATUS_OPTIONS = [
  { value: "", label: "Semua status" },
  { value: "belum_bayar", label: "Belum Bayar" },
  { value: "sebagian", label: "Sebagian" },
  { value: "lunas", label: "Lunas" },
];

export default function StaffKeuanganDashboardPage() {
  // state filter
  const [status, setStatus] = useState("");
  const [bulan, setBulan] = useState("");
  const [tahun, setTahun] = useState("");
  const [search, setSearch] = useState("");

  const filters = {
    status: status || undefined,
    bulan: bulan ? Number(bulan) : undefined,
    tahun: tahun ? Number(tahun) : undefined,
    search: search || undefined,
  };

  const ringkasanQuery = useRingkasanTagihan(filters);
  const tagihanQuery = useTagihanList({ ...filters, page: 1, per_page: 10 });

  const ringkasan = ringkasanQuery.data?.ringkasan;
  const tagihan = tagihanQuery.data?.data ?? [];

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="space-y-1">
        <h1 className="text-lg md:text-xl font-semibold text-eschool-text-main">
          Dashboard Staff Keuangan
        </h1>
        <p className="text-xs md:text-sm text-eschool-text-muted">
          Pantau ringkasan tagihan SPP dan akses cepat ke tagihan yang perlu
          dibayar.
        </p>
      </div>

      {/* FILTER BAR */}
      <section className="bg-white border border-eschool-border-soft rounded-2xl p-3 md:p-4 flex flex-col md:flex-row md:items-end gap-3">
        <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-3">
          {/* Status */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-medium text-eschool-text-muted">
              Status tagihan
            </label>
            <select
              className="h-9 rounded-lg border border-eschool-border-soft px-2 text-xs focus:outline-none focus:ring-1 focus:ring-eschool-red bg-eschool-input-bg"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value || "all"} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Bulan */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-medium text-eschool-text-muted">
              Bulan
            </label>
            <select
              className="h-9 rounded-lg border border-eschool-border-soft px-2 text-xs focus:outline-none focus:ring-1 focus:ring-eschool-red bg-eschool-input-bg"
              value={bulan}
              onChange={(e) => setBulan(e.target.value)}
            >
              <option value="">Semua</option>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>
                  {m.toString().padStart(2, "0")}
                </option>
              ))}
            </select>
          </div>

          {/* Tahun */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-medium text-eschool-text-muted">
              Tahun
            </label>
            <select
              className="h-9 rounded-lg border border-eschool-border-soft px-2 text-xs focus:outline-none focus:ring-1 focus:ring-eschool-red bg-eschool-input-bg"
              value={tahun}
              onChange={(e) => setTahun(e.target.value)}
            >
              <option value="">Semua</option>
              {["2024", "2025", "2026"].map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          {/* Search */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-medium text-eschool-text-muted">
              Cari siswa / NIS
            </label>
            <input
              type="text"
              className="h-9 rounded-lg border border-eschool-border-soft px-3 text-xs focus:outline-none focus:ring-1 focus:ring-eschool-red bg-eschool-input-bg"
              placeholder="Contoh: Budi / 2200xxxx"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <span className="text-[11px] text-eschool-text-muted md:w-32">
          {ringkasanQuery.isFetching || tagihanQuery.isFetching
            ? "Menyegarkan data..."
            : "Filter otomatis diterapkan."}
        </span>
      </section>

      {/* KARTU RINGKASAN */}
      <section className="space-y-3">
        {/* Total */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <SummaryCard
            label="Total Tagihan"
            highlight
            value={ringkasan?.total_tagihan ?? "-"}
            loading={ringkasanQuery.isLoading}
          />
          <SummaryCard
            label="Total Nominal"
            value={formatCurrency(ringkasan?.total_nominal)}
            loading={ringkasanQuery.isLoading}
          />
        </div>

        {/* Status (3) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <SummaryCard
            label="Belum Bayar"
            chip="belum_bayar"
            value={ringkasan?.belum_bayar ?? "-"}
            loading={ringkasanQuery.isLoading}
          />
          <SummaryCard
            label="Sebagian"
            chip="sebagian"
            value={ringkasan?.sebagian ?? "-"}
            loading={ringkasanQuery.isLoading}
          />
          <SummaryCard
            label="Lunas"
            chip="lunas"
            value={ringkasan?.lunas ?? "-"}
            loading={ringkasanQuery.isLoading}
          />
        </div>
      </section>

      {/* TABEL TAGIHAN TERBARU */}
      <section className="bg-white border border-eschool-border-soft rounded-2xl p-3 md:p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-eschool-text-main">
              Tagihan terbaru
            </h2>
            <p className="text-[11px] text-eschool-text-muted">
              Menampilkan 10 tagihan berdasarkan filter yang dipilih.
            </p>
          </div>
          <Link
            href="/staff/keuangan/tagihan"
            className="text-[11px] font-medium text-eschool-red hover:underline"
          >
            Lihat semua
          </Link>
        </div>

        <div className="border border-eschool-border-soft rounded-xl overflow-hidden">
          <table className="w-full text-xs">
            <thead className="bg-eschool-table-header">
              <tr className="text-left text-[11px] text-eschool-text-muted">
                <th className="px-3 py-2">Siswa</th>
                <th className="px-3 py-2">Kelas</th>
                <th className="px-3 py-2">Periode</th>
                <th className="px-3 py-2 text-right">Nominal</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {tagihanQuery.isLoading && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-3 py-4 text-center text-[11px] text-eschool-text-muted"
                  >
                    Memuat tagihan...
                  </td>
                </tr>
              )}

              {!tagihanQuery.isLoading && tagihan.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-3 py-4 text-center text-[11px] text-eschool-text-muted"
                  >
                    Tidak ada data tagihan untuk filter ini.
                  </td>
                </tr>
              )}

              {tagihan.map((row) => (
                <tr
                  key={row.id}
                  className="border-t border-eschool-border-soft hover:bg-eschool-row-hover"
                >
                  <td className="px-3 py-2">
                    <div className="flex flex-col">
                      <span className="font-medium text-[11px]">
                        {row.siswa?.nama}
                      </span>
                      <span className="text-[10px] text-eschool-text-muted">
                        NIS: {row.siswa?.nis}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-2 text-[11px]">
                    {row.kelas?.nama ?? "-"}
                  </td>
                  <td className="px-3 py-2 text-[11px]">
                    {formatMonthYear(row.bulan, row.tahun)}
                  </td>
                  <td className="px-3 py-2 text-[11px] text-right">
                    {formatCurrency(row.nominal)}
                  </td>
                  <td className="px-3 py-2">
                    <StatusPill status={row.status} />
                  </td>
                  <td className="px-3 py-2 text-right">
                    {row.status === "lunas" ? (
                      <span className="inline-flex items-center justify-center h-7 px-3 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-medium border border-emerald-200">
                        Sudah lunas
                      </span>
                    ) : (
                      <Link
                        href={`/staff/keuangan/tagihan/${row.id}/bayar`}
                        className="inline-flex items-center justify-center h-7 px-3 rounded-full bg-eschool-red text-white text-[11px] font-medium hover:bg-eschool-red-dark transition"
                      >
                        Bayar
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  highlight,
  chip,
  loading,
}: {
  label: string;
  value?: string | number;
  highlight?: boolean;
  chip?: "belum_bayar" | "sebagian" | "lunas";
  loading?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-eschool-border-soft bg-white px-3 py-3 md:px-4 md:py-4 flex flex-col gap-1">
      <span className="text-[11px] text-eschool-text-muted">{label}</span>
      <div className="flex items-baseline justify-between gap-2">
        <span
          className={`text-base md:text-lg font-semibold ${
            highlight ? "text-eschool-red" : "text-eschool-text-main"
          }`}
        >
          {loading ? "…" : value ?? "-"}
        </span>
        {chip && <StatusPill status={chip} small />}
      </div>
    </div>
  );
}

function StatusPill({
  status,
  small,
}: {
  status?: string | null;
  small?: boolean;
}) {
  const labelMap: Record<string, string> = {
    belum_bayar: "Belum bayar",
    sebagian: "Sebagian",
    lunas: "Lunas",
  };

  const label = status ? labelMap[status] ?? status : "-";

  let classes =
    "inline-flex items-center px-3 rounded-full text-[10px] font-medium";
  classes += small ? " h-5" : " h-6";

  if (status === "belum_bayar") {
    classes += " bg-red-50 text-red-600";
  } else if (status === "sebagian") {
    classes += " bg-amber-50 text-amber-700";
  } else if (status === "lunas") {
    classes += " bg-emerald-50 text-emerald-600";
  } else {
    classes += " bg-slate-50 text-slate-500";
  }

  return <span className={classes}>{label}</span>;
}
