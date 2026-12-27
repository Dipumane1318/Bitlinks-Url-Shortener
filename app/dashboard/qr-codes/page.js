"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download, QrCode } from "lucide-react";
import { useToast } from "@/components/Providers";

export default function QrCodesPage() {
  const { toast } = useToast();
  const [links, setLinks] = useState([]);
  const [selectedUrl, setSelectedUrl] = useState("");
  const [selectedSlug, setSelectedSlug] = useState("bitlinks-qr");
  const [pngUrl, setPngUrl] = useState("");
  const [svgMarkup, setSvgMarkup] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/links?limit=50", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.links.length) {
          setLinks(data.links);
          setSelectedUrl(data.links[0].shortLink);
          setSelectedSlug(data.links[0].shorturl);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedUrl) {
      setPngUrl("");
      setSvgMarkup("");
      return;
    }

    QRCode.toDataURL(selectedUrl, { width: 320, margin: 2 })
      .then(setPngUrl)
      .catch(() => setPngUrl(""));

    QRCode.toString(selectedUrl, { type: "svg", width: 320, margin: 2 })
      .then(setSvgMarkup)
      .catch(() => setSvgMarkup(""));
  }, [selectedUrl]);

  function downloadPng() {
    if (!pngUrl) return;
    const a = document.createElement("a");
    a.href = pngUrl;
    a.download = `${selectedSlug}.png`;
    a.click();
    toast("PNG QR code downloaded.", "success");
  }

  function downloadSvg() {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${selectedSlug}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    toast("SVG QR code downloaded.", "success");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">QR Codes</h1>
        <p className="text-sm text-[var(--fg-muted)] mt-1">
          Select one of your short links to generate and download a crisp QR code.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6 space-y-4">
          <h2 className="text-sm font-semibold">Select Short URL</h2>
          {loading ? (
            <div className="h-10 bg-[var(--bg-muted)] animate-pulse rounded-lg" />
          ) : links.length ? (
            <select
              value={selectedUrl}
              onChange={(e) => {
                const chosen = links.find((l) => l.shortLink === e.target.value);
                setSelectedUrl(e.target.value);
                setSelectedSlug(chosen?.shorturl || "bitlinks-qr");
              }}
              className="input-base w-full px-3.5 py-2.5 text-sm"
            >
              {links.map((link) => (
                <option key={link.id} value={link.shortLink}>
                  /{link.shorturl} — {link.url}
                </option>
              ))}
            </select>
          ) : (
            <p className="text-sm text-[var(--fg-muted)]">
              You don&apos;t have any short links yet. Create one in My Links first.
            </p>
          )}

          {selectedUrl && (
            <div className="p-3 rounded-lg bg-[var(--bg-muted)] border border-[var(--border)]">
              <p className="text-xs text-[var(--fg-muted)]">Encoded URL</p>
              <p className="text-sm font-medium break-all mt-0.5">{selectedUrl}</p>
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              disabled={!pngUrl}
              onClick={downloadPng}
              className="btn-primary px-4 py-2 text-sm inline-flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download PNG
            </button>
            <button
              type="button"
              disabled={!svgMarkup}
              onClick={downloadSvg}
              className="btn-secondary px-4 py-2 text-sm inline-flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download SVG
            </button>
          </div>
        </div>

        <div className="card p-6 flex flex-col items-center justify-center min-h-[320px]">
          {pngUrl ? (
            <div className="text-center space-y-3">
              <div className="p-4 rounded-xl bg-white border border-[var(--border)] inline-block">
                <img src={pngUrl} alt={`QR code for ${selectedUrl}`} className="w-56 h-56" />
              </div>
              <p className="text-xs text-[var(--fg-muted)]">
                Scan with any phone camera to test the redirect.
              </p>
            </div>
          ) : (
            <div className="text-center text-[var(--fg-muted)] space-y-2">
              <QrCode className="w-10 h-10 mx-auto opacity-40" />
              <p className="text-sm">Select a short link to preview its QR code.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
