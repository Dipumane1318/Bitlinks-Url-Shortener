"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Check,
  ChevronDown,
  Copy,
  Globe,
  Link2,
  Lock,
  QrCode,
  ShieldCheck,
  Sparkles,
  Timer,
  Zap,
} from "lucide-react";
import { useToast } from "@/components/Providers";

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Paste your long URL",
    description: "Enter any http or https destination URL. Optionally add a memorable custom alias.",
    icon: Link2,
  },
  {
    step: "02",
    title: "Generate & share",
    description: "BitLinks validates your link, stores it securely in MongoDB, and gives you a clean short URL.",
    icon: Zap,
  },
  {
    step: "03",
    title: "Track real performance",
    description: "Monitor clicks, unique visitors, devices, browsers, operating systems, and referrers in real time.",
    icon: BarChart3,
  },
];

const FEATURES = [
  {
    title: "Custom Short Aliases",
    description: "Replace random strings with branded, easy-to-remember slugs tailored to your campaigns.",
    icon: Sparkles,
  },
  {
    title: "Real-Time Click Analytics",
    description: "Every redirect records device type, browser, OS, referrer source, and anonymized visitor hash.",
    icon: BarChart3,
  },
  {
    title: "QR Code Generator",
    description: "Instantly generate scannable QR codes for any short link and export them as crisp PNG or SVG files.",
    icon: QrCode,
  },
  {
    title: "Expiration Controls",
    description: "Set expiration dates or toggle links active and inactive anytime directly from your dashboard.",
    icon: Timer,
  },
  {
    title: "Protected Dashboards",
    description: "Manage your own links securely with bcrypt-hashed passwords and signed HTTP-only session cookies.",
    icon: Lock,
  },
  {
    title: "Fast Global Redirects",
    description: "Built on Next.js App Router server components for low-latency link resolution and redirection.",
    icon: Globe,
  },
];

const SECURITY_POINTS = [
  {
    title: "URL Protocol Validation",
    description: "Only valid http:// and https:// URLs are accepted, preventing open-scheme javascript: or data: injections.",
  },
  {
    title: "Salted Password Hashing",
    description: "User passwords are never stored in plain text — they are hashed using bcrypt with 12 salt rounds.",
  },
  {
    title: "Signed HTTP-Only Sessions",
    description: "Authentication uses HMAC-SHA256 signed cookies with HttpOnly and SameSite=Lax flags.",
  },
  {
    title: "Privacy-Respecting Tracking",
    description: "Unique visitors are counted via truncated SHA-256 hashes instead of storing raw IP addresses.",
  },
];

const FAQS = [
  {
    q: "Do I need an account to shorten a URL?",
    a: "No. You can shorten links immediately from the homepage or the /shorten page. Create a free account to manage links, set expiration dates, generate QR codes, and view full analytics.",
  },
  {
    q: "How are clicks and unique visitors tracked?",
    a: "Whenever someone visits your short URL, BitLinks logs a real click record in MongoDB with timestamp, device, browser, operating system, referrer domain, and an anonymized visitor hash.",
  },
  {
    q: "Can I edit or disable a link after creating it?",
    a: "Yes. From the My Links dashboard, you can edit the destination URL, rename the alias, pause/resume the link, update its expiration date, or permanently delete it.",
  },
  {
    q: "Does BitLinks support QR code downloads?",
    a: "Yes. Signed-in users can pick any saved short link on the QR Codes page, preview it instantly, and download it as either PNG or SVG.",
  },
  {
    q: "Is my database connection safe?",
    a: "Yes. All MongoDB credentials live strictly in server-side environment variables and are never exposed to client bundles.",
  },
];

export default function HomePage() {
  const { toast } = useToast();
  const [url, setUrl] = useState("");
  const [alias, setAlias] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  async function handleShorten(e) {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!url.trim()) {
      setError("Please enter a URL to shorten.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim(), shorturl: alias.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message || "Could not shorten URL.");
        toast(data.message || "Could not shorten URL.", "error");
        return;
      }
      setResult(data);
      setUrl("");
      setAlias("");
      toast("Short link created successfully.", "success");
    } catch {
      setError("Network error. Please try again.");
      toast("Network error. Please try again.", "error");
    } finally {
      setSubmitting(false);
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
    <div className="bg-[var(--bg)] text-[var(--fg)]">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--bg-subtle)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--border)] bg-[var(--bg)] text-xs font-medium text-[var(--fg-muted)] mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Fast, reliable URL shortening &amp; analytics
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] max-w-4xl mx-auto">
            Shorten Links. Track Performance. Grow Smarter.
          </h1>

          <p className="mt-5 text-base sm:text-lg text-[var(--fg-muted)] max-w-2xl mx-auto leading-relaxed">
            BitLinks helps you create clean, memorable short URLs, generate scannable QR codes, and understand every click with real-time MongoDB-backed analytics.
          </p>

          {/* Hero Shortener Form */}
          <form
            onSubmit={handleShorten}
            className="mt-10 max-w-2xl mx-auto card p-3 shadow-sm text-left"
          >
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com/your-very-long-url"
                className="input-base flex-1 px-4 py-3 text-sm"
                aria-label="Destination URL"
              />
              <input
                type="text"
                value={alias}
                onChange={(e) => setAlias(e.target.value)}
                placeholder="Custom alias (optional)"
                className="input-base sm:w-44 px-3.5 py-3 text-sm"
                aria-label="Custom alias"
              />
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary px-5 py-3 text-sm whitespace-nowrap inline-flex items-center justify-center gap-2"
              >
                {submitting ? "Shortening..." : "Shorten URL"}
                {!submitting && <ArrowRight className="w-4 h-4" />}
              </button>
            </div>

            {error && (
              <p className="mt-2.5 px-1 text-xs text-rose-500">{error}</p>
            )}

            {result?.shortLink && (
              <div className="mt-3 p-3 rounded-lg bg-[var(--bg-muted)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-[var(--fg-muted)]">Your short link is ready</p>
                  <a
                    href={result.shortLink}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline truncate block"
                  >
                    {result.shortLink}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="btn-secondary px-3.5 py-2 text-xs inline-flex items-center justify-center gap-1.5 shrink-0"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? "Copied" : "Copy URL"}
                </button>
              </div>
            )}
          </form>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/register"
              className="btn-primary px-5 py-2.5 text-sm inline-flex items-center gap-1.5"
            >
              Get Started Free
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/shorten"
              className="btn-secondary px-5 py-2.5 text-sm"
            >
              Open Full Shortener
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            How BitLinks Works
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight">
            From long URL to actionable insight in seconds
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="card p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
                    <Icon className="w-5 h-5" />
                  </span>
                  <span className="text-xs font-mono text-[var(--fg-muted)]">{item.step}</span>
                </div>
                <h3 className="text-base font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm text-[var(--fg-muted)] leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Key Features */}
      <section id="features" className="border-y border-[var(--border)] bg-[var(--bg-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Key Features
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">
              Everything you need to manage links like a real SaaS team
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="card p-6">
                  <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[var(--border)] bg-[var(--bg-muted)] mb-4">
                    <Icon className="w-5 h-5 text-[var(--fg)]" />
                  </div>
                  <h3 className="text-base font-semibold">{feature.title}</h3>
                  <p className="mt-2 text-sm text-[var(--fg-muted)] leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Choose BitLinks & Analytics Preview */}
      <section id="analytics" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Why Choose BitLinks
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">
              Clear, honest analytics backed by your real database
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[var(--fg-muted)] leading-relaxed">
              No bloated enterprise dashboards or confusing metrics. Every chart inside your BitLinks dashboard is computed directly from real click events stored in MongoDB.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {[
                "Filter click trends across 7 days, 30 days, 90 days, or all time",
                "See exact device, browser, and operating system breakdowns",
                "Track top-performing links and recent referrer sources",
                "Export clean PNG and SVG QR codes for print and digital campaigns",
              ].map((text) => (
                <li key={text} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <Link href="/register" className="btn-primary px-5 py-2.5 text-sm inline-flex items-center gap-1.5">
                Explore the Dashboard
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Product UI Preview Card (clearly labeled as preview) */}
          <div className="card p-6 bg-[var(--bg-subtle)]">
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="text-xs font-medium text-[var(--fg-muted)]">Dashboard Interface Preview</p>
                <p className="text-sm font-semibold">Live Analytics &amp; Link Management</p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-medium border border-[var(--border)] bg-[var(--bg)] text-[var(--fg-muted)]">
                Preview
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              {[
                { label: "Total Links", value: "Your links" },
                { label: "Total Clicks", value: "Real-time" },
                { label: "Active Links", value: "Instant toggle" },
                { label: "Unique Visitors", value: "SHA-256 hashed" },
              ].map((stat) => (
                <div key={stat.label} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3.5">
                  <p className="text-xs text-[var(--fg-muted)]">{stat.label}</p>
                  <p className="mt-1 text-sm font-semibold">{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-4">
              <p className="text-xs font-medium text-[var(--fg-muted)] mb-3">
                Analytics captured per redirect
              </p>
              <div className="flex flex-wrap gap-2">
                {["Timestamp", "Device Type", "Browser", "Operating System", "Referrer", "Unique Visitor Hash"].map(
                  (tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded-md text-xs bg-[var(--bg-muted)] border border-[var(--border)] text-[var(--fg)]"
                    >
                      {tag}
                    </span>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section className="border-y border-[var(--border)] bg-[var(--bg-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              <ShieldCheck className="w-4 h-4" />
              Security First
            </div>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">
              Built with practical security defaults
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {SECURITY_POINTS.map((item) => (
              <div key={item.title} className="card p-5">
                <h3 className="text-sm font-semibold">{item.title}</h3>
                <p className="mt-2 text-xs text-[var(--fg-muted)] leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            FAQ
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight">
            Frequently asked questions
          </h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q} className="card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left text-sm font-medium hover:bg-[var(--bg-subtle)] transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[var(--fg-muted)] shrink-0 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-[var(--fg-muted)] leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
