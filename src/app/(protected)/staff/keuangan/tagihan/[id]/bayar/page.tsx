"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  useBayarTagihanCash,
  useTagihanById,
  formatCurrency,
  formatMonthYear,
} from "@/features/keuangan/api";

export default function StaffKeuanganBayarTagihanPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const tagihanId = Number(params.id);

  const [jumlahBayar, setJumlahBayar] = useState("");
  const [tanggalBayar, setTanggalBayar] = useState("");
  const [catatan, setCatatan] = useState("");

  const tagihanQuery = useTagihanById(tagihanId);
  const bayarMutation = useBayarTagihanCash();

  const tagihan = tagihanQuery.data;
  const status = tagihan?.status ?? "-";
  const isLunas = status === "lunas";

  const nominal = tagihan?.nominal ?? 0;

  // kalau backend kirim field extra (walau schema belum), kita pakai
  const sudahDibayar =
    (tagihan?.total_dibayar ?? tagihan?.sudah_dibayar ?? 0) || 0;

  const sisaFromBackend = tagihan?.sisa;
  const sisaComputed =
    typeof sisaFromBackend === "number"
      ? sisaFromBackend
      : status === "belum_bayar"
      ? nominal
      : status === "lunas"
      ? 0
      : undefined; // sebagian -> butuh data backend, kalau tidak ada tampil "-"

  const periodeLabel = useMemo(() => {
    if (!tagihan) return "-";
    return formatMonthYear(tagihan?.bulan, tagihan?.tahun);
  }, [tagihan]);

  const jumlahNum = Number(jumlahBayar);
  const jumlahEmptyOrInvalid =
    !jumlahBayar || Number.isNaN(jumlahNum) || jumlahNum <= 0;

  const melebihiSisa =
    typeof sisaComputed === "number" ? jumlahNum > sisaComputed : false;

  const disabledAll =
    tagihanQuery.isLoading ||
    tagihanQuery.isFetching ||
    bayarMutation.isPending ||
    isLunas;

  const canSubmit = !disabledAll && !jumlahEmptyOrInvalid && !melebihiSisa;

  const onSubmit = () => {
    if (!tagihan) return;
    if (isLunas) return;

    bayarMutation.mutate(
      {
        tagihanId,
        jumlah_bayar: jumlahNum,
        tanggal_bayar: tanggalBayar || null,
        catatan: catatan || null,
      },
      {
        onSuccess: () => router.push("/staff/keuangan"),
      }
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-lg md:text-xl font-semibold text-eschool-text-main">
            Bayar Tagihan SPP
          </h1>
          <p className="text-xs md:text-sm text-eschool-text-muted">
            Pembayaran untuk satu bulan (metode: <b>Cash</b>).
          </p>
        </div>

        <Link
          href="/staff/keuangan/tagihan"
          className="text-[11px] font-medium text-eschool-red hover:underline"
        >
          Kembali
        </Link>
      </div>

      {tagihanQuery.isLoading && (
        <div className="bg-white border border-eschool-border-soft rounded-2xl p-4 text-sm text-eschool-text-muted">
          Memuat detail tagihan...
        </div>
      )}

      {!tagihanQuery.isLoading && !tagihan && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-sm text-red-700">
          Tagihan tidak ditemukan dari endpoint <b>/staff/tagihan</b>.
        </div>
      )}

      {!!tagihan && (
        <>
          {/* INFO */}
          <section className="bg-white border border-eschool-border-soft rounded-2xl p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
            <InfoCard label="Siswa" value={tagihan?.siswa?.nama ?? "-"} />
            <InfoCard label="Kelas" value={tagihan?.kelas?.nama ?? "-"} />
            <InfoCard label="Periode" value={periodeLabel} />
            <InfoCard label="Status" value={<StatusPill status={status} />} />
          </section>

          {/* NOMINAL / SISA */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <SummaryBox
              label="Nominal Tagihan"
              value={formatCurrency(nominal)}
            />
            <SummaryBox
              label="Sudah Dibayar"
              value={formatCurrency(sudahDibayar)}
            />
            <SummaryBox
              label="Sisa Bayar"
              value={
                typeof sisaComputed === "number"
                  ? formatCurrency(sisaComputed)
                  : status === "sebagian"
                  ? "— (butuh data backend)"
                  : "—"
              }
              highlight
            />
          </section>

          {isLunas && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-sm text-emerald-800">
              Tagihan ini <b>sudah lunas</b>. Semua input & tombol
              dinonaktifkan.
            </div>
          )}

          {/* FORM */}
          <section className="bg-white border border-eschool-border-soft rounded-2xl p-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-medium text-eschool-text-muted">
                  Jumlah Bayar (Rp) <span className="text-rose-600">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  className="h-9 rounded-lg border border-eschool-border-soft px-3 text-xs focus:outline-none focus:ring-1 focus:ring-eschool-red bg-eschool-input-bg disabled:opacity-60"
                  placeholder="Contoh: 150000"
                  value={jumlahBayar}
                  onChange={(e) => setJumlahBayar(e.target.value)}
                  disabled={disabledAll}
                />

                <p className="text-[10px] text-eschool-text-muted">
                  Metode pembayaran: <b>Cash</b>
                </p>

                {typeof sisaComputed === "number" && melebihiSisa && (
                  <p className="text-[10px] text-red-600">
                    Jumlah bayar melebihi sisa bayar (
                    {formatCurrency(sisaComputed)}).
                  </p>
                )}
                {status === "sebagian" && typeof sisaComputed !== "number" && (
                  <p className="text-[10px] text-amber-700">
                    Tagihan <b>sebagian</b>. Untuk menampilkan sisa secara
                    akurat, backend perlu mengirim field <b>sisa</b> /{" "}
                    <b>total_dibayar</b>.
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-medium text-eschool-text-muted">
                  Tanggal Bayar (opsional)
                </label>
                <input
                  type="date"
                  className="h-9 rounded-lg border border-eschool-border-soft px-3 text-xs focus:outline-none focus:ring-1 focus:ring-eschool-red bg-eschool-input-bg disabled:opacity-60"
                  value={tanggalBayar}
                  onChange={(e) => setTanggalBayar(e.target.value)}
                  disabled={disabledAll}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-medium text-eschool-text-muted">
                  Catatan (opsional)
                </label>
                <input
                  type="text"
                  className="h-9 rounded-lg border border-eschool-border-soft px-3 text-xs focus:outline-none focus:ring-1 focus:ring-eschool-red bg-eschool-input-bg disabled:opacity-60"
                  placeholder="Contoh: Bayar kekurangan"
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  disabled={disabledAll}
                />
              </div>
            </div>

            {bayarMutation.isError && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-3 text-[12px] text-red-700">
                Gagal menyimpan pembayaran.
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => router.back()}
                className="h-9 px-4 rounded-lg border border-eschool-border-soft bg-white text-xs font-medium text-eschool-text-main hover:bg-slate-50 disabled:opacity-60"
                disabled={disabledAll}
              >
                Batal
              </button>

              <button
                type="button"
                onClick={onSubmit}
                className="h-9 px-4 rounded-lg bg-eschool-red text-white text-xs font-semibold hover:bg-eschool-red-dark disabled:opacity-60"
                disabled={!canSubmit}
              >
                {bayarMutation.isPending ? "Memproses..." : "Simpan Pembayaran"}
              </button>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function InfoCard({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-eschool-border-soft bg-white px-3 py-3">
      <p className="text-[11px] text-eschool-text-muted">{label}</p>
      <div className="mt-1 text-[12px] font-semibold text-eschool-text-main">
        {value}
      </div>
    </div>
  );
}

function SummaryBox({
  label,
  value,
  highlight,
}: {
  label: string;
  value: React.ReactNode;
  highlight?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-eschool-border-soft bg-white px-4 py-4">
      <p className="text-[11px] text-eschool-text-muted">{label}</p>
      <p
        className={`mt-1 text-base font-semibold ${
          highlight ? "text-eschool-red" : "text-eschool-text-main"
        }`}
      >
        {value}
      </p>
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

  if (status === "belum_bayar") classes += " bg-red-50 text-red-600";
  else if (status === "sebagian") classes += " bg-amber-50 text-amber-700";
  else if (status === "lunas") classes += " bg-emerald-50 text-emerald-700";
  else classes += " bg-slate-50 text-slate-500";

  return <span className={classes}>{label}</span>;
}
