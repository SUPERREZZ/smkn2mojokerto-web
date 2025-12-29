"use client";

import { apiClient } from "@/shared/api/openapi/client";
import type { components, operations } from "@/shared/api/openapi/schema";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuthStore } from "@/shared/store/useAuthStore";

/** =========================
 *  TYPE HELPERS (ROBUST)
 *  ========================= */

// Fallback aman kalau operationId belum ada di schema
type OpOrAny<K extends string> = K extends keyof operations ? operations[K] : any;

type ParamsOf<K extends string> = OpOrAny<K> extends { parameters: infer P } ? P : {};
type QueryOf<K extends string> =
  ParamsOf<K> extends { query?: infer Q }
  ? (Q extends never ? {} : NonNullable<Q>)
  : ParamsOf<K> extends { query: infer Q }
  ? Q
  : {};

type PathOf<K extends string> =
  ParamsOf<K> extends { path?: infer P }
  ? (P extends never ? {} : NonNullable<P>)
  : ParamsOf<K> extends { path: infer P }
  ? P
  : {};

type ReqJsonOf<K extends string> =
  OpOrAny<K> extends { requestBody: { content: { "application/json": infer B } } }
  ? B
  : never;

type Resp200Of<K extends string> =
  OpOrAny<K> extends { responses: infer R }
  ? (R extends { 200: infer X } ? X : R extends { "200": infer X } ? X : never)
  : never;

type Json200Of<K extends string> =
  Resp200Of<K> extends { content: { "application/json": infer J } } ? J : void;

// Jika schema bilang content?: never, kita fallback ke any supaya frontend tetap jalan
type JsonOrAny<K extends string> = Json200Of<K> extends void ? any : Json200Of<K>;

/** =========================
 *  SCHEMA TYPES
 *  ========================= */

export type Tagihan = components["schemas"]["TagihanSpp"];
export type PembayaranSpp = components["schemas"]["PembayaranSpp"];

/** =========================
 *  STAFF KEUANGAN - TAGIHAN
 *  ========================= */

// opId dari schema kamu
type OP_RINGKASAN = "96440cb46da0602465079bd4bc691d77";
type OP_TAGIHAN_LIST = "101b58cef1f1737c04dfcbe5a71c5668"; // jika ada di schema kamu
type OP_TAGIHAN_PER_SISWA = "e1a93df13e006adc5891e1bc96ec1fe8";

export type RingkasanQuery = QueryOf<OP_RINGKASAN>;
export type RingkasanResponse = JsonOrAny<OP_RINGKASAN>;

export type TagihanQuery = QueryOf<OP_TAGIHAN_LIST>;
export type TagihanListResponse = JsonOrAny<OP_TAGIHAN_LIST>;

export type TagihanPerSiswaQuery = QueryOf<OP_TAGIHAN_PER_SISWA>;

/** GET /staff/tagihan-ringkasan */
export function useRingkasanTagihan(params: RingkasanQuery = {}) {
  return useQuery<RingkasanResponse>({
    queryKey: ["staff-tagihan-ringkasan", params],
    queryFn: async () => {
      const res = await apiClient.GET("/staff/tagihan-ringkasan", {
        params: { query: params as any },
      });
      if ((res as any).error) throw (res as any).error;
      return (res as any).data!;
    },
  });
}

/** GET /staff/tagihan (kalau endpoint ini ada di schema kamu) */
export function useTagihanList(params: TagihanQuery = {}) {
  return useQuery<TagihanListResponse>({
    queryKey: ["staff-tagihan-list", params],
    queryFn: async () => {
      const res = await (apiClient as any).GET("/staff/tagihan", {
        params: { query: params },
      });
      if (res?.error) throw res.error;
      return res?.data;
    },
  });
}

/** GET /staff/tagihan-per-siswa (response schema content?: never, jadi `any`) */
export function useTagihanPerSiswa(params: TagihanPerSiswaQuery = {}) {
  return useQuery<any>({
    queryKey: ["staff-tagihan-per-siswa", params],
    queryFn: async () => {
      const res = await (apiClient as any).GET("/staff/tagihan-per-siswa", {
        params: { query: params },
      });
      if (res?.error) throw res.error;
      return res?.data;
    },
  });
}

/**
 * Note: cari 1 tagihan by ID 
 * Note:  pakai /staff/tagihan list paginated.
 */
async function fetchTagihanById(tagihanId: number): Promise<Tagihan | null> {
  const per_page = 50;
  let page = 1;
  let last_page = 1;

  while (page <= last_page) {
    const res = await (apiClient as any).GET("/staff/tagihan", {
      params: { query: { page, per_page } },
    });
    if (res?.error) throw res.error;

    const list = (res?.data?.data ?? []) as Tagihan[];
    const found = list.find((t) => Number(t?.id) === tagihanId);
    if (found) return found;

    last_page = res?.data?.meta?.last_page ?? page;
    page += 1;
  }

  return null;
}

export function useTagihanById(tagihanId: number) {
  return useQuery<Tagihan | null>({
    queryKey: ["staff-tagihan-by-id", tagihanId],
    queryFn: () => fetchTagihanById(tagihanId),
    enabled: Number.isFinite(tagihanId) && tagihanId > 0,
  });
}

/** =========================
 *  STAFF KEUANGAN - BAYAR SPP (LUMPSUM PER SISWA)
 *  ========================= */

type OP_BAYAR_SPP_SISWA = "821ec47652ec4ce0912511111369043f";
export type BayarSppBody = ReqJsonOf<OP_BAYAR_SPP_SISWA>;
export type BayarSppResponse = JsonOrAny<OP_BAYAR_SPP_SISWA>; // schema content?: never => any

/** Bayar SPP untuk 1 siswa (metode bebas) */
export function useBayarSppUntukSiswa(siswaId: number) {
  return useMutation<BayarSppResponse, unknown, BayarSppBody>({
    mutationKey: ["staff-siswa-bayar-spp", siswaId],
    mutationFn: async (body) => {
      const res = await (apiClient as any).POST("/staff/siswa/{siswa}/bayar-spp", {
        params: { path: { siswa: siswaId } },
        body,
      });
      if (res?.error) throw res.error;
      return res?.data;
    },
  });
}

/** Versi cash-only (kalau UI kamu memang kunci cash) */
export function useBayarSppUntukSiswaCash(siswaId: number) {
  return useMutation<BayarSppResponse, unknown, Omit<BayarSppBody, "metode">>({
    mutationKey: ["staff-siswa-bayar-spp-cash", siswaId],
    mutationFn: async (payload) => {
      const res = await (apiClient as any).POST("/staff/siswa/{siswa}/bayar-spp", {
        params: { path: { siswa: siswaId } },
        body: { ...payload, metode: "cash" } as BayarSppBody,
      });
      if (res?.error) throw res.error;
      return res?.data;
    },
  });
}

/** =========================
 *  PEMBAYARAN SPP (RIWAYAT)
 *  ========================= */

type OP_PEMBAYARAN_LIST = "782d12d0c265e5d865f184e6923198a2";
export type PembayaranSppQuery = QueryOf<OP_PEMBAYARAN_LIST>;

/** GET /staff/pembayaran-spp (response schema content?: never => any) */
export function usePembayaranSppList(params: PembayaranSppQuery = {}) {
  return useQuery<any>({
    queryKey: ["staff-pembayaran-spp", params],
    queryFn: async () => {
      const res = await (apiClient as any).GET("/staff/pembayaran-spp", {
        params: { query: params },
      });
      if (res?.error) throw res.error;
      return res?.data;
    },
  });
}

/** =========================
 *  PDF (STRUK & LAPORAN)
 *  - schema binary application/pdf => pakai fetch
 *  ========================= */

export async function fetchStrukSppPdfBlob(
  pembayaranId: number,
  disposition: "inline" | "attachment" = "inline"
): Promise<Blob> {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL!;
  const token = useAuthStore.getState().token;

  const url = `${base}/staff/pembayaran-spp/${pembayaranId}/struk.pdf?disposition=${disposition}`;

  const res = await fetch(url, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      Accept: "application/pdf",
    },
  });

  if (!res.ok) throw new Error(`Gagal ambil struk (${res.status})`);
  return await res.blob();
}

export async function fetchLaporanSppPdfBlob(args: {
  kelas_ids: number[];        // max 2
  periode_from: string;       // YYYY-MM
  periode_to: string;         // YYYY-MM
  disposition?: "inline" | "attachment";
}): Promise<Blob> {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL!;
  const token = useAuthStore.getState().token;

  const url = new URL(`${base}/staff/keuangan/laporan-spp.pdf`);
  (args.kelas_ids ?? []).slice(0, 2).forEach((id) => {
    url.searchParams.append("kelas_ids[]", String(id));
  });
  url.searchParams.set("periode_from", args.periode_from);
  url.searchParams.set("periode_to", args.periode_to);
  url.searchParams.set("disposition", args.disposition ?? "attachment");

  const res = await fetch(url.toString(), {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      Accept: "application/pdf",
    },
  });

  if (!res.ok) throw new Error(`Gagal ambil laporan (${res.status})`);
  return await res.blob();
}

/** =========================
 *  UTIL FORMAT
 *  ========================= */

export function formatCurrency(value?: number | null): string {
  if (value === undefined || value === null) return "-";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

/** Output contoh: "Agustus 2025" */
export function formatMonthYear(bulan?: number, tahun?: number) {
  if (!bulan || !tahun) return "-";
  const date = new Date(tahun, bulan - 1, 1);
  return new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
  }).format(date);
}
