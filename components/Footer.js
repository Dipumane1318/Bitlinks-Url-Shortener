import React from "react";
import Link from "next/link";
import { Link2 } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--bg-subtle)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <Link href="/" className="flex items-center gap-2 font-semibold text-lg">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600 text-white">
                <Link2 className="w-4 h-4" />
              </span>
              <span>BitLinks</span>
            </Link>
            <p className="text-sm text-[var(--fg-muted)] max-w-sm leading-relaxed">
              Modern URL shortening, custom aliases, QR code generation, and real-time click analytics built for developers, creators, and teams.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3">Product</h3>
            <ul className="space-y-2 text-sm text-[var(--fg-muted)]">
              <li><Link href="/shorten" className="hover:text-[var(--fg)]">URL Shortener</Link></li>
              <li><Link href="/dashboard" className="hover:text-[var(--fg)]">Dashboard</Link></li>
              <li><Link href="/dashboard/analytics" className="hover:text-[var(--fg)]">Analytics</Link></li>
              <li><Link href="/dashboard/qr-codes" className="hover:text-[var(--fg)]">QR Codes</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3">Account</h3>
            <ul className="space-y-2 text-sm text-[var(--fg-muted)]">
              <li><Link href="/login" className="hover:text-[var(--fg)]">Log in</Link></li>
              <li><Link href="/register" className="hover:text-[var(--fg)]">Create account</Link></li>
              <li><Link href="/forgot-password" className="hover:text-[var(--fg)]">Forgot password</Link></li>
              <li><Link href="/#faq" className="hover:text-[var(--fg)]">FAQ</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[var(--border)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--fg-muted)]">
          <p>© {new Date().getFullYear()} BitLinks. Built by Dipak Mane.</p>
          <p>Powered by Next.js, Tailwind CSS, and MongoDB.</p>
        </div>
      </div>
    </footer>
  );
}
