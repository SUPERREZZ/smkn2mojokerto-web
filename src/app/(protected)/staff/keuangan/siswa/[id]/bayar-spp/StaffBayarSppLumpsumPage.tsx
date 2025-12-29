"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiClient } from "@/shared/api/openapi/client";

interface Props {
  siswaId: number;
}

export function StaffBayarSppLumpsumPage({ siswaId }: Props) {
  const router = useRouter();
  const [jumlahBayar, setJumlahBayar] = useState("");
  const [metode, setMetode] = useState<"cash" | "transfer" | "qris">("cash");
  const [tanggalBayar, setTanggalBayar] = useState("");
  const [catatan, setCatatan] = useState("");

  const bayarMutation = useMutation({
    mutationFn: async () => {
      // NOTE:
      // - Endpoint ini ada di dokumen backend: POST /staff/siswa/{siswa}/bayar-spp
      // - Karena schema.d.ts bisa berbeda antar versi, kita cast apiClient ke any agar tidak menghalangi kompilasi.
      const res = await (apiClient as any).POST("/staff/siswa/{siswa}/bayar-spp", {
        params: { path: { siswa: siswaId } },
        body: {
          jumlah_bayar: Number(jumlahBayar),
          metode,
          tanggal_bayar: tanggalBayar || null,
          catatan: catatan || null,
          bukti_url: null,
        },
      });

      if (res?.error) {
        throw new Error("Gagal mencatat pembayaran Serentak");
      }

      return res?.data;
    },
    onSuccess: () => {
      router.push("/staff/keuangan/tagihan-per-siswa");
    },
  });

  const isValid = !!jumlahBayar && Number(jumlahBayar) > 0;

  return (
    <div className="max-w-xl space-y-4">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-eschool-text-main">
          Pembayaran Lumpsum SPP
        </h1>
        <p className="text-xs text-eschool-text-muted">
          Siswa ID: <span className="font-medium">{siswaId}</span>. Sistem akan
          membayar tagihan dari bulan tertua hingga uang habis.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-eschool-border-soft p-4 space-y-3">
        <div className="space-y-1">
          <label className="text-[11px] font-medium text-eschool-text-muted">
            Jumlah Bayar
          </label>
          <input
            type="number"
            className="w-full h-9 rounded-lg border border-eschool-border-soft px-3 text-xs bg-eschool-input-bg outline-none focus:ring-1 focus:ring-eschool-red"
            placeholder="Contoh: 500000"
            value={jumlahBayar}
            onChange={(e) => setJumlahBayar(e.target.value)}
          />
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-medium text-eschool-text-muted">
            Metode
          </label>
          <div className="flex gap-2">
            {(["cash", "transfer", "qris"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMetode(m)}
                className={`h-8 px-3 rounded-full border text-[11px] font-medium transition ${
                  metode === m
                    ? "border-eschool-red bg-eschool-red-soft text-eschool-red"
                    : "border-eschool-border-soft text-eschool-text-muted hover:bg-eschool-row-hover"
                }`}
              >
                {m.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-medium text-eschool-text-muted">
            Tanggal Bayar (opsional)
          </label>
          <input
            type="date"
            className="w-full h-9 rounded-lg border border-eschool-border-soft px-3 text-xs bg-eschool-input-bg outline-none focus:ring-1 focus:ring-eschool-red"
            value={tanggalBayar}
            onChange={(e) => setTanggalBayar(e.target.value)}
          />
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-medium text-eschool-text-muted">
            Catatan (opsional)
          </label>
          <textarea
            rows={3}
            className="w-full rounded-lg border border-eschool-border-soft px-3 py-2 text-xs bg-eschool-input-bg outline-none focus:ring-1 focus:ring-eschool-red resize-none"
            placeholder="Contoh: Bayar tunggakan s.d Oktober"
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => router.back()}
            className="h-9 px-4 rounded-lg border border-eschool-border-soft text-[11px] hover:bg-eschool-row-hover"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={!isValid || bayarMutation.isPending}
            onClick={() => bayarMutation.mutate()}
            className="h-9 px-4 rounded-lg bg-eschool-red text-white text-[11px] font-semibold hover:bg-eschool-red-dark disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {bayarMutation.isPending ? "Menyimpan..." : "Simpan Pembayaran"}
          </button>
        </div>

        {bayarMutation.isError && (
          <p className="text-xs text-red-600">
            {(bayarMutation.error as Error).message}
          </p>
        )}
      </div>
    </div>
  );
}
