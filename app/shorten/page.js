"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy, Link2, ExternalLink } from "lucide-react";
import { useToast } from "@/components/Providers";

export default function ShortenPage() {
  const { toast } = useToast();
  const [url, setUrl] = useState("");
  const [shorturl, setShorturl] = useState("");
  const [title, setTitle] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!url.trim()) {
      setError("Please enter a destination URL.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: url.trim(),
          shorturl: shorturl.trim(),
          title: title.trim(),
          expiresAt: expiresAt || null,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message || "Failed to shorten URL.");
        toast(data.message || "Failed to shorten URL.", "error");
        return;
      }
      setResult(data);
      setUrl("");
      setShorturl("");
      setTitle("");
      setExpiresAt("");
      toast("Short URL generated successfully.", "success");
    } catch {
      setError("Network error. Please try again.");
      toast("Network error. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    if (!result?.shortLink) return;
    await navigator.clipboard.writeText(result.shortLink);
    setCopied(true);
    toast("Copied to clipboard.", "success");
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 mb-4">
          <Link2 className="w-6 h-6" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">Create a short link</h1>
        <p className="mt-2 text-sm text-[var(--fg-muted)]">
          Shorten any URL with an optional custom alias and expiration date.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 sm:p-8 space-y-5">
        <div>
          <label className="block text-sm font-medium mb-1.5" htmlFor="dest-url">
            Destination URL *
          </label>
          <input
            id="dest-url"
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/long/article/path"
            className="input-base w-full px-3.5 py-2.5 text-sm"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5" htmlFor="custom-alias">
              Custom alias (optional)
            </label>
            <input
              id="custom-alias"
              type="text"
              value={shorturl}
              onChange={(e) => setShorturl(e.target.value)}
              placeholder="e.g. launch-2026"
              className="input-base w-full px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5" htmlFor="expires-at">
              Expiration date (optional)
            </label>
            <input
              id="expires-at"
              type="date"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className="input-base w-full px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5" htmlFor="link-title">
            Title / note (optional)
          </label>
          <input
            id="link-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Portfolio campaign link"
            className="input-base w-full px-3.5 py-2.5 text-sm"
          />
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-xs text-rose-600 dark:text-rose-400">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full py-2.5 text-sm inline-flex items-center justify-center gap-2"
        >
          {loading ? "Generating..." : "Generate short URL"}
          {!loading && <ArrowRight className="w-4 h-4" />}
        </button>
      </form>

      {result?.shortLink && (
        <div className="mt-6 card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              Short link ready
            </p>
            <a
              href={result.shortLink}
              target="_blank"
              rel="noreferrer"
              className="text-base font-semibold text-blue-600 dark:text-blue-400 hover:underline truncate block mt-0.5"
            >
              {result.shortLink}
            </a>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="btn-secondary px-3.5 py-2 text-xs inline-flex items-center gap-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
            <a
              href={result.shortLink}
              target="_blank"
              rel="noreferrer"
              className="btn-primary px-3.5 py-2 text-xs inline-flex items-center gap-1.5"
            >
              Open
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      )}

      <p className="mt-6 text-center text-xs text-[var(--fg-muted)]">
        Want to manage, edit, and track all your links?{" "}
        <Link href="/dashboard" className="text-blue-600 dark:text-blue-400 hover:underline font-medium">
          Go to Dashboard
        </Link>
      </p>
    </div>
  );
}
