"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { components } from "@/shared/api/openapi/schema";
import { apiClient } from "@/shared/api/openapi/client";

type TagihanSpp = components["schemas"]["TagihanSpp"];
type PembayaranSpp = components["schemas"]["PembayaranSpp"];

interface Props {
  tagihanId: number;
}

export function StaffBayarTagihanPage({ tagihanId }: Props) {
  const router = useRouter();
  const [jumlahBayar, setJumlahBayar] = useState("");
  const [metode, setMetode] = useState<"cash" | "transfer" | "qris">("cash");
  const [catatan, setCatatan] = useState("");

  const bayarMutation = useMutation({
    mutationFn: async () => {
      const res = await apiClient.POST("/staff/tagihan/{tagihan}/bayar", {
        params: { path: { tagihan: tagihanId } },
        body: {
          jumlah_bayar: Number(jumlahBayar),
          metode,
          catatan: catatan || null,
          tanggal_bayar: null,
          bukti_url: null,
        },
      });

      if (res.error) {
        throw new Error("Gagal mencatat pembayaran");
      }

      return res.data as {
        message?: string;
        tagihan?: TagihanSpp;
        pembayaran?: PembayaranSpp;
      };
    },
    onSuccess: () => {
      router.push("/staff/keuangan/tagihan");
    },
  });

  const isValid = !!jumlahBayar && Number(jumlahBayar) > 0;

  return (
    <div className="max-w-xl space-y-4">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-eschool-text-main">
          Pembayaran Tagihan #{tagihanId}
        </h1>
        <p className="text-xs text-eschool-text-muted">
          Isi jumlah bayar dan metode. Status tagihan akan diperbarui otomatis.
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
            placeholder="Masukkan nominal (Rp)"
            value={jumlahBayar}
            onChange={(e) => setJumlahBayar(e.target.value)}
          />
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-medium text-eschool-text-muted">
            Metode Pembayaran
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
            Catatan (opsional)
          </label>
          <textarea
            className="w-full rounded-lg border border-eschool-border-soft px-3 py-2 text-xs bg-eschool-input-bg outline-none focus:ring-1 focus:ring-eschool-red resize-none"
            rows={3}
            placeholder="Contoh: Lunas Juli"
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
