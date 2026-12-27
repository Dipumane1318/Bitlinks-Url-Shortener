"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, LogOut, Moon, Sun } from "lucide-react";
import { useAuth, useTheme, useToast } from "@/components/Providers";

export default function SettingsPage() {
  const router = useRouter();
  const { logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);

  async function handlePasswordChange(e) {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast("New password must be at least 6 characters.", "error");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast(data.message || "Could not update password.", "error");
        return;
      }
      toast("Password updated successfully.", "success");
      setCurrentPassword("");
      setNewPassword("");
    } catch {
      toast("Network error.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await logout();
    router.push("/");
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-[var(--fg-muted)] mt-1">
          Configure your appearance, security, and session preferences.
        </p>
      </div>

      {/* Theme Preferences */}
      <div className="card p-6 space-y-4">
        <h2 className="text-sm font-semibold">Appearance</h2>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setTheme("light")}
            className={`px-4 py-2.5 rounded-lg border text-sm font-medium inline-flex items-center gap-2 ${
              theme === "light"
                ? "border-blue-600 bg-blue-50 text-blue-700"
                : "border-[var(--border)] bg-[var(--bg)] text-[var(--fg-muted)]"
            }`}
          >
            <Sun className="w-4 h-4" />
            Light mode
          </button>
          <button
            type="button"
            onClick={() => setTheme("dark")}
            className={`px-4 py-2.5 rounded-lg border text-sm font-medium inline-flex items-center gap-2 ${
              theme === "dark"
                ? "border-blue-500 bg-blue-950/50 text-blue-400"
                : "border-[var(--border)] bg-[var(--bg)] text-[var(--fg-muted)]"
            }`}
          >
            <Moon className="w-4 h-4" />
            Dark mode
          </button>
        </div>
      </div>

      {/* Change Password */}
      <form onSubmit={handlePasswordChange} className="card p-6 space-y-4">
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <Lock className="w-4 h-4" />
          Change Password
        </h2>
        <div>
          <label className="block text-sm font-medium mb-1.5" htmlFor="cur-pw">
            Current password
          </label>
          <input
            id="cur-pw"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="input-base w-full px-3.5 py-2.5 text-sm"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5" htmlFor="new-pw">
            New password
          </label>
          <input
            id="new-pw"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="At least 6 characters"
            className="input-base w-full px-3.5 py-2.5 text-sm"
            required
          />
        </div>
        <button type="submit" disabled={saving} className="btn-primary px-5 py-2.5 text-sm">
          {saving ? "Updating..." : "Update password"}
        </button>
      </form>

      {/* Sign Out */}
      <div className="card p-6 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold">Sign out</h2>
          <p className="text-xs text-[var(--fg-muted)] mt-0.5">
            End your current BitLinks session on this browser.
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="px-4 py-2 rounded-lg text-sm font-medium border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 inline-flex items-center gap-2"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>
    </div>
  );
}
