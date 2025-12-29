"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  useTagihanPerSiswa,
  formatCurrency,
  formatMonthYear,
} from "@/features/keuangan/api";

const STATUS_OPTIONS = [
  { value: "", label: "Semua status" },
  { value: "belum_bayar", label: "Belum Bayar" },
  { value: "sebagian", label: "Sebagian" },
  { value: "lunas", label: "Lunas" },
];

export default function StaffKeuanganTagihanPerSiswaPage() {
  const [status, setStatus] = useState("");
  const [bulan, setBulan] = useState("");
  const [tahun, setTahun] = useState("");
  const [search, setSearch] = useState("");

  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(15);

  const query = useMemo(
    () => ({
      status: status || undefined,
      bulan: bulan ? Number(bulan) : undefined,
      tahun: tahun ? Number(tahun) : undefined,
      search: search || undefined,
      page,
      per_page: perPage,
    }),
    [status, bulan, tahun, search, page, perPage]
  );

  const perSiswaQuery = useTagihanPerSiswa(query);

  const raw = perSiswaQuery.data as any;
  const rows: any[] = raw?.data ?? raw?.items ?? raw?.rows ?? [];
  const meta = raw?.meta ?? raw?.pagination ?? undefined;

  const canPrev = (meta?.current_page ?? page) > 1;
  const canNext =
    meta?.last_page !== undefined
      ? (meta.current_page ?? page) < meta.last_page
      : rows.length === perPage;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-lg md:text-xl font-semibold text-eschool-text-main">
          Tagihan SPP Per Siswa
        </h1>
        <p className="text-xs md:text-sm text-eschool-text-muted">
          Layar cepat untuk staff: cari siswa, lihat total tunggakan, lalu input
          pembayaran lumpsum.
        </p>
      </div>

      {/* FILTER */}
      <section className="bg-white border border-eschool-border-soft rounded-2xl p-3 md:p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-medium text-eschool-text-muted">
              Status
            </label>
            <select
              className="h-9 rounded-lg border border-eschool-border-soft px-2 text-xs focus:outline-none focus:ring-1 focus:ring-eschool-red bg-eschool-input-bg"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value || "all"} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-medium text-eschool-text-muted">
              Bulan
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
              Tahun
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
              type="text"
              className="h-9 rounded-lg border border-eschool-border-soft px-3 text-xs focus:outline-none focus:ring-1 focus:ring-eschool-red bg-eschool-input-bg"
              placeholder="Contoh: Budi / 2200xxxx"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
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
                : perSiswaQuery.isFetching
                ? "Memuat..."
                : ""}
            </span>
          </div>

          <div className="text-[11px] text-eschool-text-muted">
            {perSiswaQuery.isFetching ? "Menyegarkan data..." : ""}
          </div>
        </div>
      </section>

      {/* TABLE */}
      <section className="bg-white border border-eschool-border-soft rounded-2xl overflow-hidden">
        <div className="border-b border-eschool-border-soft px-4 py-3">
          <h2 className="text-sm font-semibold text-eschool-text-main">
            Ringkasan per siswa
          </h2>
          <p className="text-[11px] text-eschool-text-muted">
            Klik "Bayar Lumpsum" untuk mencatat pembayaran berdasarkan uang yang
            dibayar wali siswa.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-eschool-table-header">
              <tr className="text-left text-[11px] text-white">
                <th className="px-4 py-3">Siswa</th>
                <th className="px-4 py-3">Kelas</th>
                <th className="px-4 py-3 text-right">Belum lunas</th>
                <th className="px-4 py-3 text-right">Tunggakan</th>
                <th className="px-4 py-3">Bulan belum lunas</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {perSiswaQuery.isLoading && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-[11px] text-eschool-text-muted"
                  >
                    Memuat data...
                  </td>
                </tr>
              )}

              {!perSiswaQuery.isLoading && rows.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-[11px] text-eschool-text-muted"
                  >
                    Tidak ada data.
                  </td>
                </tr>
              )}

              {rows.map((row, idx) => {
                const siswa = row?.siswa ?? row?.student ?? row;
                const kelas = row?.siswa.kelas ?? row?.student.kelas ?? row;

                const totalBulan =
                  row?.total_bulan_belum_lunas ??
                  row?.total_bulan ??
                  row?.belum_lunas ??
                  row?.belum_lunas_count ??
                  0;

                const tunggakan =
                  row?.total_tunggakan ??
                  row?.tunggakan ??
                  row?.total_tunggakan_rp ??
                  0;

                const rincian: any[] =
                  row?.rincian ??
                  row?.rincian_bulan ??
                  row?.detail ??
                  row?.tagihan ??
                  [];

                const bulanBelumLunas = Array.isArray(rincian)
                  ? rincian
                      .filter((r) => r?.status && r.status !== "lunas")
                      .map((r) => ({
                        bulan: Number(r.bulan),
                        tahun: Number(r.tahun),
                        status: r.status,
                      }))
                  : [];

                return (
                  <tr
                    key={siswa?.id ?? idx}
                    className="border-t border-eschool-border-soft hover:bg-eschool-row-hover"
                  >
                    <td className="px-4 py-3">
                      <div className="flex flex-col">
                        <span className="font-medium text-[11px]">
                          {siswa?.nama ?? "-"}
                        </span>
                        <span className="text-[10px] text-eschool-text-muted">
                          NIS: {siswa?.nis ?? "-"}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[11px]">{kelas ?? "-"}</td>
                    <td className="px-4 py-3 text-[11px] text-right">
                      {Number(totalBulan) || 0}
                    </td>
                    <td className="px-4 py-3 text-[11px] text-right">
                      {formatCurrency(Number(tunggakan) || 0)}
                    </td>
                    <td className="px-4 py-3">
                      <MonthChips items={bulanBelumLunas} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {siswa?.id ? (
                        <Link
                          href={`/staff/keuangan/siswa/${siswa.id}/bayar-spp`}
                          className="inline-flex items-center justify-center h-8 px-3 rounded-full bg-eschool-red text-white text-[11px] font-medium hover:bg-eschool-red-dark transition"
                        >
                          Bayar
                        </Link>
                      ) : (
                        <span className="text-[11px] text-eschool-text-muted">
                          -
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="border-t border-eschool-border-soft px-4 py-3 flex items-center justify-between">
          <p className="text-[11px] text-eschool-text-muted">
            Halaman {meta?.current_page ?? page}
            {meta?.last_page ? ` dari ${meta.last_page}` : ""}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!canPrev}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="h-8 px-3 rounded-lg border border-eschool-border-soft text-[11px] hover:bg-eschool-row-hover disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Sebelumnya
            </button>
            <button
              type="button"
              disabled={!canNext}
              onClick={() => setPage((p) => p + 1)}
              className="h-8 px-3 rounded-lg bg-eschool-red text-white text-[11px] font-medium hover:bg-eschool-red-dark disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </section>

      <p className="text-[11px] text-eschool-text-muted">
        Catatan: jika format response backend untuk endpoint{" "}
        <span className="font-medium">/staff/tagihan-per-siswa</span>
        berbeda, halaman ini tetap berjalan (fallback) tetapi mungkin butuh
        sedikit penyesuaian mapping field.
      </p>
    </div>
  );
}

function MonthChips({
  items,
}: {
  items: { bulan: number; tahun: number; status?: string }[];
}) {
  if (!items || items.length === 0) {
    return <span className="text-[11px] text-eschool-text-muted">-</span>;
  }

  const shown = items.slice(0, 4);
  const rest = Math.max(0, items.length - shown.length);

  return (
    <div className="flex flex-wrap gap-1">
      {shown.map((it, i) => (
        <span
          key={`${it.bulan}-${it.tahun}-${i}`}
          className="inline-flex items-center h-6 px-2 rounded-full bg-eschool-red-soft text-eschool-red text-[10px] font-medium"
        >
          {formatMonthYear(it.bulan, it.tahun)}
        </span>
      ))}
      {rest > 0 && (
        <span className="inline-flex items-center h-6 px-2 rounded-full bg-slate-100 text-slate-600 text-[10px] font-medium">
          +{rest}
        </span>
      )}
    </div>
  );
}
