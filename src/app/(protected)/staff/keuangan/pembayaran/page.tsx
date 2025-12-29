"use client";

import { useMemo, useState } from "react";
import {
  usePembayaranSppList,
  fetchStrukSppPdfBlob,
  formatCurrency,
  formatMonthYear,
} from "@/features/keuangan/api";

const METODE_OPTIONS = [
  { value: "", label: "Semua metode" },
  { value: "cash", label: "CASH" },
  { value: "transfer", label: "TRANSFER" },
  { value: "qris", label: "QRIS" },
];
type MetodeBayar = "" | "cash" | "transfer" | "qris";

export default function StaffKeuanganPembayaranPage() {
  const [kelasId, setKelasId] = useState("");
  const [metode, setMetode] = useState<MetodeBayar>("");
  const [bulan, setBulan] = useState("");
  const [tahun, setTahun] = useState("");
  const [search, setSearch] = useState("");

  // tanggal bayar (opsional) — BIARKAN DEFAULT KOSONG
  const [tanggalFrom, setTanggalFrom] = useState("");
  const [tanggalTo, setTanggalTo] = useState("");

  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(15);

  // loading struk per-row
  const [strukLoading, setStrukLoading] = useState<{
    id: number;
    mode: "inline" | "attachment";
  } | null>(null);

  const query = useMemo(
    () => ({
      kelas_id: kelasId ? Number(kelasId) : undefined,
      metode: metode || undefined,
      bulan: bulan ? Number(bulan) : undefined,
      tahun: tahun ? Number(tahun) : undefined,
      search: search || undefined,
      tanggal_from: tanggalFrom || undefined,
      tanggal_to: tanggalTo || undefined,
      page,
      per_page: perPage,
    }),
    [
      kelasId,
      metode,
      bulan,
      tahun,
      search,
      tanggalFrom,
      tanggalTo,
      page,
      perPage,
    ]
  );

  const pembayaranQuery = usePembayaranSppList(query);
  const rows = pembayaranQuery.data?.data ?? [];
  const meta = pembayaranQuery.data?.meta;

  const canPrev = (meta?.current_page ?? page) > 1;
  const canNext =
    meta?.last_page !== undefined
      ? (meta.current_page ?? page) < meta.last_page
      : rows.length === perPage;

  async function handleStruk(id: number, mode: "inline" | "attachment") {
    setStrukLoading({ id, mode });
    try {
      const blob = await fetchStrukSppPdfBlob(id, mode);

      // preview
      if (mode === "inline") {
        const objUrl = URL.createObjectURL(blob);
        window.open(objUrl, "_blank", "noopener,noreferrer");
        // revoke agak telat biar tab kebuka aman
        setTimeout(() => URL.revokeObjectURL(objUrl), 30_000);
        return;
      }

      // download
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objUrl;
      a.download = `struk-spp-${id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(objUrl), 1000);
    } finally {
      setStrukLoading(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-lg md:text-xl font-semibold text-eschool-text-main">
          Riwayat Pembayaran
        </h1>
        <p className="text-xs md:text-sm text-eschool-text-muted">
          Filter pembayaran berdasarkan kelas, periode tagihan, metode, dan
          pencarian siswa.
        </p>
      </div>

      {/* FILTER */}
      <section className="bg-white border border-eschool-border-soft rounded-2xl p-3 md:p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-medium text-eschool-text-muted">
              Kelas ID
            </label>
            <input
              className="h-9 rounded-lg border border-eschool-border-soft px-3 text-xs focus:outline-none focus:ring-1 focus:ring-eschool-red bg-eschool-input-bg"
              placeholder="Contoh: 3"
              value={kelasId}
              onChange={(e) => {
                setKelasId(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-medium text-eschool-text-muted">
              Metode
            </label>
            <select
              className="h-9 rounded-lg border border-eschool-border-soft px-2 text-xs focus:outline-none focus:ring-1 focus:ring-eschool-red bg-eschool-input-bg"
              value={metode}
              onChange={(e) => {
                setMetode(e.target.value as MetodeBayar);
                setPage(1);
              }}
            >
              {METODE_OPTIONS.map((opt) => (
                <option key={opt.value || "all"} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-medium text-eschool-text-muted">
              Bulan Tagihan
            </label>
            <select
              className="h-9 rounded-lg border border-eschool-border-soft px-2 text-xs focus:outline-none focus:ring-1 focus:ring-eschool-red bg-eschool-input-bg"
              value={bulan}
              onChange={(e) => {
                setBulan(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Semua</option>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>
                  {m.toString().padStart(2, "0")}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-medium text-eschool-text-muted">
              Tahun Tagihan
            </label>
            <select
              className="h-9 rounded-lg border border-eschool-border-soft px-2 text-xs focus:outline-none focus:ring-1 focus:ring-eschool-red bg-eschool-input-bg"
              value={tahun}
              onChange={(e) => {
                setTahun(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Semua</option>
              {Array.from({ length: 6 }, (_, i) => 2023 + i).map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1 md:col-span-2">
            <label className="text-[11px] font-medium text-eschool-text-muted">
              Cari siswa / NIS
            </label>
            <input
              className="h-9 rounded-lg border border-eschool-border-soft px-3 text-xs focus:outline-none focus:ring-1 focus:ring-eschool-red bg-eschool-input-bg"
              placeholder="Contoh: Budi / 2200xxxx"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          {/* opsional: filter tanggal bayar */}
          <div className="flex flex-col gap-1 md:col-span-3">
            <label className="text-[11px] font-medium text-eschool-text-muted">
              Tanggal Bayar (opsional) - Dari
            </label>
            <input
              type="date"
              className="h-9 rounded-lg border border-eschool-border-soft px-3 text-xs focus:outline-none focus:ring-1 focus:ring-eschool-red bg-eschool-input-bg"
              value={tanggalFrom}
              onChange={(e) => {
                setTanggalFrom(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="flex flex-col gap-1 md:col-span-3">
            <label className="text-[11px] font-medium text-eschool-text-muted">
              Tanggal Bayar (opsional) - Sampai
            </label>
            <input
              type="date"
              className="h-9 rounded-lg border border-eschool-border-soft px-3 text-xs focus:outline-none focus:ring-1 focus:ring-eschool-red bg-eschool-input-bg"
              value={tanggalTo}
              onChange={(e) => {
                setTanggalTo(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
          <div className="flex items-center gap-2 text-[11px] text-eschool-text-muted">
            <span>Per halaman:</span>
            <select
              className="h-8 rounded-lg border border-eschool-border-soft px-2 text-[11px] focus:outline-none focus:ring-1 focus:ring-eschool-red bg-eschool-input-bg"
              value={perPage}
              onChange={(e) => {
                setPerPage(Number(e.target.value));
                setPage(1);
              }}
            >
              {[10, 15, 20, 30, 50].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            <span>
              {meta?.total !== undefined
                ? `Total: ${meta.total}`
                : pembayaranQuery.isFetching
                ? "Memuat..."
                : ""}
            </span>
          </div>

          <div className="text-[11px] text-eschool-text-muted">
            {pembayaranQuery.isFetching ? "Menyegarkan data..." : ""}
          </div>
        </div>
      </section>

      {/* TABLE */}
      <section className="bg-white border border-eschool-border-soft rounded-2xl overflow-hidden">
        <div className="border-b border-eschool-border-soft px-4 py-3">
          <h2 className="text-sm font-semibold text-eschool-text-main">
            Data pembayaran
          </h2>
          <p className="text-[11px] text-eschool-text-muted">
            Gunakan tombol Struk untuk preview/download PDF.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-eschool-table-header">
              <tr className="text-left text-[11px] text-white">
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Siswa</th>
                <th className="px-4 py-3">Kelas</th>
                <th className="px-4 py-3">Periode</th>
                <th className="px-4 py-3">Metode</th>
                <th className="px-4 py-3 text-right">Jumlah</th>
                <th className="px-4 py-3 text-right">Aksi</th>
                {/* ✅ kolom aksi */}
              </tr>
            </thead>

            <tbody>
              {pembayaranQuery.isLoading && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-[11px] text-eschool-text-muted"
                  >
                    Memuat pembayaran...
                  </td>
                </tr>
              )}

              {!pembayaranQuery.isLoading && rows.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-[11px] text-eschool-text-muted"
                  >
                    Tidak ada data pembayaran.
                  </td>
                </tr>
              )}

              {rows.map((row: any) => {
                const isBusy = strukLoading?.id === row.id;
                const periode = row?.tagihan
                  ? formatMonthYear(
                      Number(row.tagihan.bulan),
                      Number(row.tagihan.tahun)
                    )
                  : "-";

                return (
                  <tr
                    key={row.id}
                    className="border-t border-eschool-border-soft hover:bg-eschool-row-hover"
                  >
                    <td className="px-4 py-2 text-[11px]">
                      {row.tanggal_bayar ?? "-"}
                    </td>

                    <td className="px-4 py-2">
                      <div className="flex flex-col">
                        <span className="font-medium text-[11px]">
                          {row.siswa?.nama ?? "-"}
                        </span>
                        <span className="text-[10px] text-eschool-text-muted">
                          NIS: {row.siswa?.nis ?? "-"}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-2 text-[11px]">
                      {row.siswa?.kelas?.nama ?? "-"}
                    </td>

                    <td className="px-4 py-2 text-[11px]">{periode}</td>

                    <td className="px-4 py-2 text-[11px]">
                      {(row.metode ?? "-").toString().toUpperCase()}
                    </td>

                    <td className="px-4 py-2 text-[11px] text-right">
                      {formatCurrency(Number(row.nominal_bayar ?? 0))}
                    </td>

                    {/* ✅ AKSI: tombol modern, sama kayak halaman lain */}
                    <td className="px-4 py-2 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleStruk(row.id, "inline")}
                          className="inline-flex items-center justify-center h-7 px-3 rounded-full border border-eschool-border-soft text-[11px] font-medium text-eschool-text-muted hover:bg-eschool-row-hover transition disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          {isBusy && strukLoading?.mode === "inline"
                            ? "..."
                            : "Preview"}
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleStruk(row.id, "attachment")}
                          className="inline-flex items-center justify-center h-7 px-3 rounded-full bg-eschool-red text-white text-[11px] font-medium hover:bg-eschool-red-dark transition disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          {isBusy && strukLoading?.mode === "attachment"
                            ? "..."
                            : "Download"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-eschool-border-soft">
          <span className="text-[11px] text-eschool-text-muted">
            {meta?.current_page && meta?.last_page
              ? `Halaman ${meta.current_page} dari ${meta.last_page}`
              : ""}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!canPrev}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="h-8 px-3 rounded-lg border border-eschool-border-soft text-[11px] hover:bg-eschool-row-hover disabled:opacity-60"
            >
              Prev
            </button>
            <button
              type="button"
              disabled={!canNext}
              onClick={() => setPage((p) => p + 1)}
              className="h-8 px-3 rounded-lg border border-eschool-border-soft text-[11px] hover:bg-eschool-row-hover disabled:opacity-60"
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
