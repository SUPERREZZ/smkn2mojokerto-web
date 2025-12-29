"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { PageCard } from "@/shared/ui/PageCard";
import { useLaporanSppPdf } from "@/features/keuangan/laporanSppPdf";
import * as pdfjsLib from "pdfjs-dist/build/pdf.mjs";

// Konfigurasi worker PDF.js (wajib untuk render canvas)
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

function isValidYm(value: string) {
  return /^\d{4}-\d{2}$/.test(value);
}

function toClassIds(input1: string, input2: string): number[] {
  const ids = [input1, input2]
    .map((v) => v.trim())
    .filter(Boolean)
    .map((v) => Number(v))
    .filter((n) => Number.isFinite(n) && n > 0);

  // unique + max 2
  return Array.from(new Set(ids)).slice(0, 2);
}

export default function StaffKeuanganLaporanSppPage() {
  const { isAuthReady, preview, download, isPreviewing, isDownloading, error } =
    useLaporanSppPdf();

  const [kelas1, setKelas1] = useState<string>("");
  const [kelas2, setKelas2] = useState<string>("");

  const now = useMemo(() => {
    const d = new Date();
    const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
      2,
      "0"
    )}`;
    return ym;
  }, []);

  const [periodeFrom, setPeriodeFrom] = useState<string>(now);
  const [periodeTo, setPeriodeTo] = useState<string>(now);

  const kelasIds = useMemo(() => toClassIds(kelas1, kelas2), [kelas1, kelas2]);

  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pdfBuffer, setPdfBuffer] = useState<ArrayBuffer | null>(null);
  const [filename, setFilename] = useState<string>("laporan-spp.pdf");

  const pdfDocRef = useRef<any>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [scale, setScale] = useState<number>(1.25);
  const [viewMode, setViewMode] = useState<"gambar" | "pdf">("gambar");

  // cleanup object URL
  useEffect(() => {
    return () => {
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    };
  }, [pdfUrl]);

  const canSubmit =
    isAuthReady &&
    kelasIds.length >= 1 &&
    kelasIds.length <= 2 &&
    isValidYm(periodeFrom) &&
    isValidYm(periodeTo) &&
    periodeFrom <= periodeTo;

  async function handlePreview() {
    const res = await preview({
      kelasIds,
      periodeFrom,
      periodeTo,
    });

    // object URL untuk iframe / open tab
    if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    const objUrl = URL.createObjectURL(res.blob);
    setPdfUrl(objUrl);

    // buffer untuk render gambar via pdf.js
    setPdfBuffer(res.arrayBuffer);
    setFilename(res.filename);
    setViewMode("gambar");
  }

  async function handleDownload() {
    const res = await download({
      kelasIds,
      periodeFrom,
      periodeTo,
    });

    const objUrl = URL.createObjectURL(res.blob);
    const a = document.createElement("a");
    a.href = objUrl;
    a.download = res.filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(objUrl), 500);
  }

  // load pdf doc saat buffer berubah
  useEffect(() => {
    if (!pdfBuffer) {
      pdfDocRef.current = null;
      setNumPages(0);
      setPage(1);
      return;
    }

    let cancelled = false;
    (async () => {
      const task = pdfjsLib.getDocument({ data: pdfBuffer });
      const doc = await task.promise;
      if (cancelled) return;
      pdfDocRef.current = doc;
      setNumPages(doc.numPages);
      setPage(1);
    })().catch(() => {
      // dibiarkan, error akan muncul dari fetch mutation
    });

    return () => {
      cancelled = true;
    };
  }, [pdfBuffer]);

  // render page ke canvas
  useEffect(() => {
    const doc = pdfDocRef.current;
    const canvas = canvasRef.current;
    if (!doc || !canvas || numPages === 0) return;

    const safePage = Math.max(1, Math.min(page, numPages));
    if (safePage !== page) setPage(safePage);

    let cancelled = false;
    (async () => {
      const pdfPage = await doc.getPage(safePage);
      if (cancelled) return;

      const viewport = pdfPage.getViewport({ scale });
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      await pdfPage.render({ canvasContext: ctx, viewport }).promise;
    })();

    return () => {
      cancelled = true;
    };
  }, [page, scale, numPages]);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-lg md:text-xl font-semibold text-eschool-text-main">
          Laporan SPP (PDF)
        </h1>
        <p className="text-xs md:text-sm text-eschool-text-muted">
          Generate laporan SPP berdasarkan periode dan kelas (maksimal 2 kelas).
          Preview akan ditampilkan sebagai gambar (PDF.js) dan opsi tab PDF.
        </p>
      </div>

      <PageCard title="Filter Laporan">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-medium text-eschool-text-muted">
              Kelas ID #1
            </label>
            <input
              className="h-9 rounded-lg border border-eschool-border-soft px-3 text-xs focus:outline-none focus:ring-1 focus:ring-eschool-red bg-eschool-input-bg"
              placeholder="Contoh: 3"
              value={kelas1}
              onChange={(e) => setKelas1(e.target.value)}
              inputMode="numeric"
            />
            <p className="text-[10px] text-eschool-text-muted">
              Isi ID kelas sesuai data master.
            </p>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-medium text-eschool-text-muted">
              Kelas ID #2 (opsional)
            </label>
            <input
              className="h-9 rounded-lg border border-eschool-border-soft px-3 text-xs focus:outline-none focus:ring-1 focus:ring-eschool-red bg-eschool-input-bg"
              placeholder="Contoh: 4"
              value={kelas2}
              onChange={(e) => setKelas2(e.target.value)}
              inputMode="numeric"
            />
            <p className="text-[10px] text-eschool-text-muted">
              Kosongkan jika hanya 1 kelas.
            </p>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-medium text-eschool-text-muted">
              Periode dari
            </label>
            <input
              type="month"
              className="h-9 rounded-lg border border-eschool-border-soft px-3 text-xs focus:outline-none focus:ring-1 focus:ring-eschool-red bg-eschool-input-bg"
              value={periodeFrom}
              onChange={(e) => setPeriodeFrom(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-medium text-eschool-text-muted">
              Sampai
            </label>
            <input
              type="month"
              className="h-9 rounded-lg border border-eschool-border-soft px-3 text-xs focus:outline-none focus:ring-1 focus:ring-eschool-red bg-eschool-input-bg"
              value={periodeTo}
              onChange={(e) => setPeriodeTo(e.target.value)}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              className="h-9 px-4 rounded-lg bg-eschool-red text-white text-xs font-semibold disabled:opacity-50"
              disabled={!canSubmit || isPreviewing}
              onClick={handlePreview}
            >
              {isPreviewing ? "Membuat preview..." : "Preview"}
            </button>

            <button
              className="h-9 px-4 rounded-lg border border-eschool-border-soft text-xs font-semibold disabled:opacity-50"
              disabled={!canSubmit || isDownloading}
              onClick={handleDownload}
            >
              {isDownloading ? "Mengunduh..." : "Download PDF"}
            </button>

            {pdfUrl && (
              <button
                className="h-9 px-4 rounded-lg border border-eschool-border-soft text-xs"
                onClick={() =>
                  window.open(pdfUrl, "_blank", "noopener,noreferrer")
                }
              >
                Buka di tab baru
              </button>
            )}
          </div>

          <div className="text-[11px] text-eschool-text-muted">
            {kelasIds.length ? (
              <span>
                Kelas: <b>{kelasIds.join(", ")}</b> • Periode:{" "}
                <b>{periodeFrom}</b> s.d. <b>{periodeTo}</b>
              </span>
            ) : (
              <span>Isi minimal 1 kelas ID.</span>
            )}
          </div>
        </div>

        {!isAuthReady && (
          <p className="mt-3 text-[11px] text-eschool-text-muted">
            Memuat sesi login... jika tombol tidak aktif, pastikan kamu sudah
            login sebagai Staff Keuangan.
          </p>
        )}

        {error && (
          <p className="mt-3 text-[11px] text-red-600">{error.message}</p>
        )}
      </PageCard>

      <PageCard title="Preview">
        {!pdfBuffer && !pdfUrl ? (
          <div className="text-[11px] text-eschool-text-muted">
            Belum ada preview. Klik tombol <b>Preview</b>.
          </div>
        ) : (
          <div className="space-y-3">
            {/* Toggle */}
            <div className="flex items-center gap-2">
              <button
                className={`h-8 px-3 rounded-lg text-[11px] border ${
                  viewMode === "gambar"
                    ? "bg-eschool-red-soft/40 border-eschool-red text-eschool-red font-semibold"
                    : "border-eschool-border-soft"
                }`}
                onClick={() => setViewMode("gambar")}
              >
                Gambar (PDF.js)
              </button>
              <button
                className={`h-8 px-3 rounded-lg text-[11px] border ${
                  viewMode === "pdf"
                    ? "bg-eschool-red-soft/40 border-eschool-red text-eschool-red font-semibold"
                    : "border-eschool-border-soft"
                }`}
                onClick={() => setViewMode("pdf")}
                disabled={!pdfUrl}
              >
                PDF
              </button>
              <div className="ml-auto text-[11px] text-eschool-text-muted truncate">
                {filename}
              </div>
            </div>

            {viewMode === "pdf" && pdfUrl ? (
              <iframe
                src={pdfUrl}
                title="Preview PDF"
                className="w-full h-[75vh] rounded-lg border border-eschool-border-soft"
              />
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    className="h-8 px-3 rounded-lg border border-eschool-border-soft text-[11px] disabled:opacity-50"
                    disabled={numPages <= 1 || page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    ◀ Prev
                  </button>
                  <button
                    className="h-8 px-3 rounded-lg border border-eschool-border-soft text-[11px] disabled:opacity-50"
                    disabled={numPages <= 1 || page >= numPages}
                    onClick={() => setPage((p) => Math.min(numPages, p + 1))}
                  >
                    Next ▶
                  </button>

                  <span className="text-[11px] text-eschool-text-muted">
                    Halaman <b>{page}</b> / <b>{numPages || 1}</b>
                  </span>

                  <div className="flex items-center gap-2 ml-auto">
                    <span className="text-[11px] text-eschool-text-muted">
                      Zoom
                    </span>
                    <select
                      className="h-8 rounded-lg border border-eschool-border-soft px-2 text-[11px] focus:outline-none focus:ring-1 focus:ring-eschool-red bg-eschool-input-bg"
                      value={scale}
                      onChange={(e) => setScale(Number(e.target.value))}
                    >
                      {[0.9, 1, 1.1, 1.25, 1.5, 1.75].map((z) => (
                        <option key={z} value={z}>
                          {Math.round(z * 100)}%
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="overflow-auto rounded-lg border border-eschool-border-soft bg-white">
                  <div className="p-3 flex justify-center">
                    <canvas ref={canvasRef} />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </PageCard>
    </div>
  );
}
