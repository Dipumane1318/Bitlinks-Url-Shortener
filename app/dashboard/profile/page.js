"use client";

import React, { useState } from "react";
import { User } from "lucide-react";
import { useAuth, useToast } from "@/components/Providers";

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const { toast } = useToast();
  const [name, setName] = useState(user?.name || "");
  const [avatar, setAvatar] = useState(user?.avatar || "");
  const [saving, setSaving] = useState(false);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), avatar: avatar.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast(data.message || "Could not update profile.", "error");
        return;
      }
      setUser(data.user);
      toast("Profile updated successfully.", "success");
    } catch {
      toast("Network error.", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
        <p className="text-sm text-[var(--fg-muted)] mt-1">
          Manage your personal account details.
        </p>
      </div>

      <form onSubmit={handleSave} className="card p-6 space-y-5">
        <div className="flex items-center gap-4">
          {avatar ? (
            <img
              src={avatar}
              alt={user?.name || "Profile"}
              className="w-16 h-16 rounded-full object-cover border border-[var(--border)]"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center border border-[var(--border)]">
              <User className="w-7 h-7" />
            </div>
          )}
          <div>
            <p className="font-semibold">{user?.name}</p>
            <p className="text-sm text-[var(--fg-muted)]">{user?.email}</p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5" htmlFor="profile-name">
            Full name
          </label>
          <input
            id="profile-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input-base w-full px-3.5 py-2.5 text-sm"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5" htmlFor="profile-email">
            Email address
          </label>
          <input
            id="profile-email"
            type="email"
            value={user?.email || ""}
            disabled
            className="input-base w-full px-3.5 py-2.5 text-sm opacity-60 cursor-not-allowed"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5" htmlFor="profile-avatar">
            Profile image URL (optional)
          </label>
          <input
            id="profile-avatar"
            type="url"
            value={avatar}
            onChange={(e) => setAvatar(e.target.value)}
            placeholder="https://..."
            className="input-base w-full px-3.5 py-2.5 text-sm"
          />
        </div>

        <button type="submit" disabled={saving} className="btn-primary px-5 py-2.5 text-sm">
          {saving ? "Saving..." : "Save changes"}
        </button>
      </form>
    </div>
  );
}
