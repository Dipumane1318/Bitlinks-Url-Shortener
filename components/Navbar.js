"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Link2, Moon, Sun, Menu, X, ArrowRight } from "lucide-react";
import { useTheme, useAuth } from "@/components/Providers";

const NAV_LINKS = [
  { href: "/#features", label: "Features" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#analytics", label: "Analytics" },
  { href: "/#faq", label: "FAQ" },
];

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { user, loading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 font-semibold text-lg tracking-tight">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600 text-white">
            <Link2 className="w-4 h-4" />
          </span>
          <span>BitLinks</span>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm text-[var(--fg-muted)]">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hover:text-[var(--fg)] transition-colors"
            >
              {item.label}
            </Link>
          ))}
          <Link href="/shorten" className="hover:text-[var(--fg)] transition-colors">
            Shorten
          </Link>
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--bg-muted)] transition-colors"
            aria-label="Toggle color theme"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {!loading && user ? (
            <Link
              href="/dashboard"
              className="btn-primary px-4 py-2 text-sm inline-flex items-center gap-1.5"
            >
              Dashboard
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          ) : (
            <>
              <Link href="/login" className="btn-secondary px-3.5 py-2 text-sm">
                Log in
              </Link>
              <Link href="/register" className="btn-primary px-4 py-2 text-sm inline-flex items-center gap-1.5">
                Get Started
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </>
          )}
        </div>

        <div className="flex md:hidden items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg border border-[var(--border)] text-[var(--fg-muted)]"
            aria-label="Toggle color theme"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="p-2 rounded-lg border border-[var(--border)] text-[var(--fg)]"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[var(--border)] bg-[var(--bg)] px-4 py-4 space-y-3">
          <div className="flex flex-col space-y-2 text-sm">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-1.5 text-[var(--fg-muted)] hover:text-[var(--fg)]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/shorten"
              onClick={() => setMobileOpen(false)}
              className="py-1.5 text-[var(--fg-muted)] hover:text-[var(--fg)]"
            >
              Shorten
            </Link>
          </div>
          <div className="pt-2 border-t border-[var(--border)] flex flex-col gap-2">
            {user ? (
              <Link
                href="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="btn-primary px-4 py-2.5 text-sm text-center"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-secondary px-4 py-2.5 text-sm text-center"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary px-4 py-2.5 text-sm text-center"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
