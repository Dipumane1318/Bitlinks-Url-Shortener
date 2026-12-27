"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Check,
  Clock,
  Copy,
  Link2,
  MousePointerClick,
  Plus,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { useToast } from "@/components/Providers";

export default function DashboardOverviewPage() {
  const { toast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quickUrl, setQuickUrl] = useState("");
  const [quickAlias, setQuickAlias] = useState("");
  const [creating, setCreating] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const loadOverview = useCallback(async () => {
    try {
      const res = await fetch("/api/analytics?range=30d", { cache: "no-store" });
      const json = await res.json();
      if (json.success) {
        setData(json);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  async function handleQuickCreate(e) {
    e.preventDefault();
    if (!quickUrl.trim()) return;
    setCreating(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: quickUrl.trim(), shorturl: quickAlias.trim() }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast(json.message || "Failed to create link.", "error");
        return;
      }
      toast("Short link created.", "success");
      setQuickUrl("");
      setQuickAlias("");
      loadOverview();
    } catch {
      toast("Network error. Please try again.", "error");
    } finally {
      setCreating(false);
    }
  }

  async function handleCopy(id, shortLink) {
    await navigator.clipboard.writeText(shortLink);
    setCopiedId(id);
    toast("Short URL copied.", "success");
    setTimeout(() => setCopiedId(null), 1800);
  }

  const overview = data?.overview || {
    totalLinks: 0,
    totalClicks: 0,
    activeLinks: 0,
    expiredLinks: 0,
  };

  const statCards = [
    { label: "Total Links", value: overview.totalLinks, icon: Link2 },
    { label: "Total Clicks", value: overview.totalClicks, icon: MousePointerClick },
    { label: "Active Links", value: overview.activeLinks, icon: Activity },
    { label: "Expired Links", value: overview.expiredLinks, icon: Clock },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard Overview</h1>
        <p className="text-sm text-[var(--fg-muted)] mt-1">
          Real-time statistics from your MongoDB database.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="card p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-[var(--fg-muted)]">{card.label}</p>
                <Icon className="w-4 h-4 text-[var(--fg-muted)]" />
              </div>
              {loading ? (
                <div className="h-8 w-20 bg-[var(--bg-muted)] animate-pulse rounded mt-2" />
              ) : (
                <p className="text-2xl font-bold mt-2">{card.value}</p>
              )}
            </div>
          );
        })}
      </div>

      {/* Quick Create */}
      <form onSubmit={handleQuickCreate} className="card p-5">
        <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Plus className="w-4 h-4 text-blue-600" />
          Quick URL Creation
        </h2>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={quickUrl}
            onChange={(e) => setQuickUrl(e.target.value)}
            placeholder="https://example.com/long-url"
            className="input-base flex-1 px-3.5 py-2 text-sm"
            required
          />
          <input
            type="text"
            value={quickAlias}
            onChange={(e) => setQuickAlias(e.target.value)}
            placeholder="Custom alias (optional)"
            className="input-base sm:w-44 px-3.5 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={creating}
            className="btn-primary px-4 py-2 text-sm whitespace-nowrap"
          >
            {creating ? "Creating..." : "Create Link"}
          </button>
        </div>
      </form>

      {/* Click Activity Chart */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold">Click Activity (Last 30 days)</h2>
          <Link
            href="/dashboard/analytics"
            className="text-xs text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
          >
            Full analytics
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="h-64 bg-[var(--bg-muted)] animate-pulse rounded-lg" />
        ) : data?.clicksOverTime?.length ? (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.clicksOverTime}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: "var(--fg-muted)" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "var(--fg-muted)" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--bg)",
                    borderColor: "var(--border)",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="clicks"
                  stroke="#2563eb"
                  fill="#2563eb"
                  fillOpacity={0.15}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-48 flex items-center justify-center text-sm text-[var(--fg-muted)] border border-dashed border-[var(--border)] rounded-lg">
            No click data recorded yet. Share a short link to see real-time charts.
          </div>
        )}
      </div>

      {/* Recent Links & Top Performing */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold">Recent Links</h2>
            <Link href="/dashboard/links" className="text-xs text-blue-600 dark:text-blue-400 hover:underline">
              View all
            </Link>
          </div>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 bg-[var(--bg-muted)] animate-pulse rounded-lg" />
              ))}
            </div>
          ) : data?.recentLinks?.length ? (
            <div className="divide-y divide-[var(--border)]">
              {data.recentLinks.map((link) => (
                <div key={link.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-blue-600 dark:text-blue-400 truncate">
                      /{link.shorturl}
                    </p>
                    <p className="text-xs text-[var(--fg-muted)] truncate">{link.url}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-[var(--fg-muted)]">{link.clicks} clicks</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(link.id, link.shortLink)}
                      className="p-1.5 rounded-md border border-[var(--border)] hover:bg-[var(--bg-muted)]"
                      aria-label="Copy short link"
                    >
                      {copiedId === link.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[var(--fg-muted)] py-6 text-center">
              No links yet. Use Quick URL Creation above to make your first link.
            </p>
          )}
        </div>

        <div className="card p-5">
          <h2 className="text-sm font-semibold mb-4">Top-Performing Links</h2>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 bg-[var(--bg-muted)] animate-pulse rounded-lg" />
              ))}
            </div>
          ) : data?.topLinks?.length ? (
            <div className="divide-y divide-[var(--border)]">
              {data.topLinks.map((link) => (
                <div key={link.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">/{link.shorturl}</p>
                    <p className="text-xs text-[var(--fg-muted)] truncate">{link.url}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-[var(--bg-muted)] shrink-0">
                    {link.clicks} clicks
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[var(--fg-muted)] py-6 text-center">
              No performance data yet.
            </p>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card p-5">
        <h2 className="text-sm font-semibold mb-4">Recent Activity</h2>
        {data?.recentActivity?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-[var(--fg-muted)] border-b border-[var(--border)]">
                  <th className="pb-2 pr-4 font-medium">Link</th>
                  <th className="pb-2 pr-4 font-medium">Device</th>
                  <th className="pb-2 pr-4 font-medium">Browser / OS</th>
                  <th className="pb-2 pr-4 font-medium">Referrer</th>
                  <th className="pb-2 font-medium">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {data.recentActivity.map((act) => (
                  <tr key={act.id}>
                    <td className="py-2.5 pr-4 font-medium">/{act.shorturl}</td>
                    <td className="py-2.5 pr-4 text-[var(--fg-muted)]">{act.device}</td>
                    <td className="py-2.5 pr-4 text-[var(--fg-muted)]">
                      {act.browser} / {act.os}
                    </td>
                    <td className="py-2.5 pr-4 text-[var(--fg-muted)]">{act.referrer}</td>
                    <td className="py-2.5 text-xs text-[var(--fg-muted)] whitespace-nowrap">
                      {new Date(act.timestamp).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-[var(--fg-muted)] py-4 text-center">
            No recent click activity recorded.
          </p>
        )}
      </div>
    </div>
  );
}
