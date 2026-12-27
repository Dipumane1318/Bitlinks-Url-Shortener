"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  Check,
  Copy,
  Edit3,
  ExternalLink,
  Plus,
  Search,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useToast } from "@/components/Providers";

export default function MyLinksPage() {
  const { toast } = useToast();
  const [links, setLinks] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(null);

  // Create form state
  const [showCreate, setShowCreate] = useState(false);
  const [newUrl, setNewUrl] = useState("");
  const [newAlias, setNewAlias] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newExpiry, setNewExpiry] = useState("");
  const [creating, setCreating] = useState(false);

  // Edit modal state
  const [editing, setEditing] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete confirm modal state
  const [deleting, setDeleting] = useState(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const loadLinks = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        search,
        status,
        page: String(page),
        limit: "10",
      });
      const res = await fetch(`/api/links?${params.toString()}`, { cache: "no-store" });
      const data = await res.json();
      if (data.success) {
        setLinks(data.links);
        setPagination(data.pagination);
      }
    } catch {
      toast("Unable to load links.", "error");
    } finally {
      setLoading(false);
    }
  }, [search, status, page, toast]);

  useEffect(() => {
    loadLinks();
  }, [loadLinks]);

  async function handleCreate(e) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: newUrl.trim(),
          shorturl: newAlias.trim(),
          title: newTitle.trim(),
          expiresAt: newExpiry || null,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast(data.message || "Could not create link.", "error");
        return;
      }
      toast("Short link created.", "success");
      setNewUrl("");
      setNewAlias("");
      setNewTitle("");
      setNewExpiry("");
      setShowCreate(false);
      setPage(1);
      loadLinks();
    } catch {
      toast("Network error.", "error");
    } finally {
      setCreating(false);
    }
  }

  async function handleToggleActive(link) {
    try {
      const res = await fetch(`/api/links/${link.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !link.active }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast(data.message || "Could not update status.", "error");
        return;
      }
      toast(`Link ${link.active ? "paused" : "activated"}.`, "success");
      loadLinks();
    } catch {
      toast("Network error.", "error");
    }
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editing) return;
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/links/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: editing.url,
          shorturl: editing.shorturl,
          title: editing.title,
          expiresAt: editing.expiresAt || null,
          active: editing.active,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast(data.message || "Could not update link.", "error");
        return;
      }
      toast("Link updated successfully.", "success");
      setEditing(null);
      loadLinks();
    } catch {
      toast("Network error.", "error");
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleting) return;
    setConfirmingDelete(true);
    try {
      const res = await fetch(`/api/links/${deleting.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast(data.message || "Could not delete link.", "error");
        return;
      }
      toast("Link deleted.", "success");
      setDeleting(null);
      loadLinks();
    } catch {
      toast("Network error.", "error");
    } finally {
      setConfirmingDelete(false);
    }
  }

  async function handleCopy(id, shortLink) {
    await navigator.clipboard.writeText(shortLink);
    setCopiedId(id);
    toast("Copied to clipboard.", "success");
    setTimeout(() => setCopiedId(null), 1800);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Links</h1>
          <p className="text-sm text-[var(--fg-muted)] mt-1">
            Create, search, edit, pause, and delete your short URLs.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="btn-primary px-4 py-2 text-sm inline-flex items-center justify-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          Create Short URL
        </button>
      </div>

      {/* Create Form */}
      {showCreate && (
        <form onSubmit={handleCreate} className="card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">New Short Link</h2>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="text-[var(--fg-muted)] hover:text-[var(--fg)]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="Destination URL (https://...)"
              className="input-base px-3.5 py-2 text-sm md:col-span-2"
              required
            />
            <input
              type="text"
              value={newAlias}
              onChange={(e) => setNewAlias(e.target.value)}
              placeholder="Custom alias (optional)"
              className="input-base px-3.5 py-2 text-sm"
            />
            <input
              type="date"
              value={newExpiry}
              onChange={(e) => setNewExpiry(e.target.value)}
              className="input-base px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Title / note (optional)"
              className="input-base px-3.5 py-2 text-sm md:col-span-2"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="btn-secondary px-4 py-2 text-sm"
            >
              Cancel
            </button>
            <button type="submit" disabled={creating} className="btn-primary px-4 py-2 text-sm">
              {creating ? "Creating..." : "Create"}
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[var(--fg-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by URL, alias, or title..."
            className="input-base w-full pl-9 pr-3.5 py-2 text-sm"
          />
        </div>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="input-base px-3.5 py-2 text-sm sm:w-44"
          aria-label="Filter by status"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="expired">Expired</option>
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-12 bg-[var(--bg-muted)] animate-pulse rounded-lg" />
            ))}
          </div>
        ) : links.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-[var(--fg-muted)] bg-[var(--bg-subtle)] border-b border-[var(--border)]">
                  <th className="px-4 py-3 font-medium">Short Link</th>
                  <th className="px-4 py-3 font-medium">Destination</th>
                  <th className="px-4 py-3 font-medium">Clicks</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {links.map((link) => {
                  const badge = link.expired
                    ? { label: "Expired", cls: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400" }
                    : link.active
                    ? { label: "Active", cls: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400" }
                    : { label: "Inactive", cls: "bg-[var(--bg-muted)] text-[var(--fg-muted)]" };

                  return (
                    <tr key={link.id} className="hover:bg-[var(--bg-subtle)]">
                      <td className="px-4 py-3">
                        <a
                          href={link.shortLink}
                          target="_blank"
                          rel="noreferrer"
                          className="font-medium text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
                        >
                          /{link.shorturl}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                        {link.title && (
                          <p className="text-xs text-[var(--fg-muted)] truncate max-w-[180px]">
                            {link.title}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-[var(--fg-muted)] max-w-[260px] truncate">
                        {link.url}
                      </td>
                      <td className="px-4 py-3 font-medium">{link.clicks}</td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(link)}
                          className={`px-2.5 py-1 rounded-full text-xs font-medium ${badge.cls}`}
                          title="Click to toggle active status"
                        >
                          {badge.label}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleCopy(link.id, link.shortLink)}
                            className="p-1.5 rounded-md border border-[var(--border)] hover:bg-[var(--bg-muted)]"
                            title="Copy short URL"
                          >
                            {copiedId === link.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-500" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setEditing({
                                ...link,
                                expiresAt: link.expiresAt ? link.expiresAt.slice(0, 10) : "",
                              })
                            }
                            className="p-1.5 rounded-md border border-[var(--border)] hover:bg-[var(--bg-muted)]"
                            title="Edit link"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleting(link)}
                            className="p-1.5 rounded-md border border-[var(--border)] text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                            title="Delete link"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-sm text-[var(--fg-muted)]">
            No links found. Create your first short link to get started.
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-[var(--fg-muted)]">
          <span>
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} links)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="btn-secondary px-2.5 py-1.5 inline-flex items-center gap-1 disabled:opacity-40"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Prev
            </button>
            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
              className="btn-secondary px-2.5 py-1.5 inline-flex items-center gap-1 disabled:opacity-40"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveEdit} className="card w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Edit Link</h2>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="w-4 h-4 text-[var(--fg-muted)]" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Destination URL</label>
              <input
                type="text"
                value={editing.url}
                onChange={(e) => setEditing({ ...editing, url: e.target.value })}
                className="input-base w-full px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Custom Alias</label>
              <input
                type="text"
                value={editing.shorturl}
                onChange={(e) => setEditing({ ...editing, shorturl: e.target.value })}
                className="input-base w-full px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Title</label>
              <input
                type="text"
                value={editing.title || ""}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="input-base w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Expiration Date</label>
              <input
                type="date"
                value={editing.expiresAt || ""}
                onChange={(e) => setEditing({ ...editing, expiresAt: e.target.value })}
                className="input-base w-full px-3 py-2 text-sm"
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={editing.active}
                onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
              />
              <span>Active (redirects enabled)</span>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="btn-secondary px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button type="submit" disabled={savingEdit} className="btn-primary px-4 py-2 text-sm">
                {savingEdit ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleting && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="card w-full max-w-sm p-6 space-y-4">
            <h2 className="text-base font-semibold">Delete short link?</h2>
            <p className="text-sm text-[var(--fg-muted)]">
              This will permanently delete <strong>/{deleting.shorturl}</strong> and all of its click analytics.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleting(null)}
                className="btn-secondary px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={confirmingDelete}
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-sm font-medium rounded-lg bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {confirmingDelete ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
