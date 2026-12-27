"use client";

import React, { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { MousePointerClick, Users, Link2 } from "lucide-react";

const RANGES = [
  { id: "7d", label: "Last 7 days" },
  { id: "30d", label: "Last 30 days" },
  { id: "90d", label: "Last 90 days" },
  { id: "all", label: "All time" },
];

export default function AnalyticsPage() {
  const [range, setRange] = useState("30d");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/analytics?range=${range}`, { cache: "no-store" })
      .then((res) => res.json())
      .then((json) => {
        if (active && json.success) setData(json);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [range]);

  const overview = data?.overview || {
    totalClicks: 0,
    rangeClicks: 0,
    uniqueVisitors: 0,
    totalLinks: 0,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
          <p className="text-sm text-[var(--fg-muted)] mt-1">
            Real click breakdowns calculated from MongoDB click records.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRange(r.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                range === r.id
                  ? "bg-blue-600 text-white border-blue-600"
                  : "border-[var(--border)] bg-[var(--bg)] text-[var(--fg-muted)] hover:text-[var(--fg)]"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-5">
          <div className="flex items-center justify-between text-xs text-[var(--fg-muted)]">
            <span>Clicks (Selected Range)</span>
            <MousePointerClick className="w-4 h-4" />
          </div>
          {loading ? (
            <div className="h-8 w-20 bg-[var(--bg-muted)] animate-pulse rounded mt-2" />
          ) : (
            <p className="text-2xl font-bold mt-2">{overview.rangeClicks}</p>
          )}
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between text-xs text-[var(--fg-muted)]">
            <span>Unique Visitors</span>
            <Users className="w-4 h-4" />
          </div>
          {loading ? (
            <div className="h-8 w-20 bg-[var(--bg-muted)] animate-pulse rounded mt-2" />
          ) : (
            <p className="text-2xl font-bold mt-2">{overview.uniqueVisitors}</p>
          )}
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between text-xs text-[var(--fg-muted)]">
            <span>Total Links</span>
            <Link2 className="w-4 h-4" />
          </div>
          {loading ? (
            <div className="h-8 w-20 bg-[var(--bg-muted)] animate-pulse rounded mt-2" />
          ) : (
            <p className="text-2xl font-bold mt-2">{overview.totalLinks}</p>
          )}
        </div>
      </div>

      {/* Clicks Over Time */}
      <div className="card p-5">
        <h2 className="text-sm font-semibold mb-4">Clicks Over Time</h2>
        {loading ? (
          <div className="h-72 bg-[var(--bg-muted)] animate-pulse rounded-lg" />
        ) : data?.clicksOverTime?.length ? (
          <div className="h-72 w-full">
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
            No clicks recorded in this date range.
          </div>
        )}
      </div>

      {/* Breakdowns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BreakdownCard title="Devices" items={data?.devices || []} loading={loading} />
        <BreakdownCard title="Browsers" items={data?.browsers || []} loading={loading} />
        <BreakdownCard title="Operating Systems" items={data?.operatingSystems || []} loading={loading} />
        <BreakdownCard title="Referrer Sources" items={data?.referrers || []} loading={loading} />
      </div>
    </div>
  );
}

function BreakdownCard({ title, items, loading }) {
  return (
    <div className="card p-5">
      <h2 className="text-sm font-semibold mb-4">{title}</h2>
      {loading ? (
        <div className="h-52 bg-[var(--bg-muted)] animate-pulse rounded-lg" />
      ) : items.length ? (
        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={items} layout="vertical" margin={{ left: 10, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: "var(--fg-muted)" }} />
              <YAxis
                type="category"
                dataKey="name"
                width={90}
                tick={{ fontSize: 12, fill: "var(--fg-muted)" }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--bg)",
                  borderColor: "var(--border)",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="value" fill="#2563eb" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="h-40 flex items-center justify-center text-sm text-[var(--fg-muted)] border border-dashed border-[var(--border)] rounded-lg">
          No data recorded yet.
        </div>
      )}
    </div>
  );
}
