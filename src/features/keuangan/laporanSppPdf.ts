"use client";

import { useAuthStore } from "@/shared/store/useAuthStore";
import { useMutation } from "@tanstack/react-query";

export type LaporanSppPdfParams = {
  kelasIds: number[]; // 1..2
  periodeFrom: string; // YYYY-MM
  periodeTo: string; // YYYY-MM
  disposition?: "inline" | "attachment";
};

type FetchPdfResult = {
  blob: Blob;
  filename: string;
  arrayBuffer: ArrayBuffer;
};

function safeJoinUrl(base: string, path: string): string {
  const b = (base ?? "").replace(/\/+$/, "");
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${b}${p}`;
}

function buildUrl(params: LaporanSppPdfParams): string {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";
  const endpoint = safeJoinUrl(base, "/staff/keuangan/laporan-spp.pdf");

  const url = new URL(endpoint);

  params.kelasIds.forEach((id) => url.searchParams.append("kelas_ids[]", String(id)));
  url.searchParams.set("periode_from", params.periodeFrom);
  url.searchParams.set("periode_to", params.periodeTo);
  if (params.disposition) url.searchParams.set("disposition", params.disposition);

  return url.toString();
}

function parseFilenameFromContentDisposition(value: string | null): string | null {
  if (!value) return null;

  // Support:
  // - attachment; filename="file.pdf"
  // - attachment; filename=file.pdf
  // - attachment; filename*=UTF-8''file.pdf
  const match = value.match(
    /filename\*=UTF-8''([^;]+)|filename="([^"]+)"|filename=([^;]+)/i
  );
  const raw = match?.[1] ?? match?.[2] ?? match?.[3];
  if (!raw) return null;
  try {
    return decodeURIComponent(raw.trim());
  } catch {
    return raw.trim();
  }
}

async function fetchPdf(params: LaporanSppPdfParams, token: string): Promise<FetchPdfResult> {
  const url = buildUrl(params);

  const res = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/pdf",
    },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Gagal mengambil PDF (${res.status}). ${text}`);
  }

  const blob = await res.blob();
  const arrayBuffer = await blob.arrayBuffer();
  const filename =
    parseFilenameFromContentDisposition(res.headers.get("content-disposition")) ??
    "laporan-spp.pdf";

  return { blob, filename, arrayBuffer };
}

/**
 * Hook untuk aksi PDF laporan SPP:
 * - preview() -> disposition=inline
 * - download() -> disposition=attachment
 */
export function useLaporanSppPdf() {
  const token = useAuthStore((s) => s.token);
  const hasHydrated = useAuthStore((s) => s.hasHydrated);
  const isAuthReady = hasHydrated && !!token;

  const previewMutation = useMutation({
    mutationKey: ["laporan-spp-pdf", "preview"],
    mutationFn: async (p: Omit<LaporanSppPdfParams, "disposition">) => {
      if (!token) throw new Error("Token belum tersedia. Silakan login ulang.");
      return fetchPdf({ ...p, disposition: "inline" }, token);
    },
  });

  const downloadMutation = useMutation({
    mutationKey: ["laporan-spp-pdf", "download"],
    mutationFn: async (p: Omit<LaporanSppPdfParams, "disposition">) => {
      if (!token) throw new Error("Token belum tersedia. Silakan login ulang.");
      return fetchPdf({ ...p, disposition: "attachment" }, token);
    },
  });

  return {
    isAuthReady,
    preview: previewMutation.mutateAsync,
    download: downloadMutation.mutateAsync,
    isPreviewing: previewMutation.isPending,
    isDownloading: downloadMutation.isPending,
    error: (previewMutation.error ?? downloadMutation.error) as Error | null,
  };
}
