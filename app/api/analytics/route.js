import clientPromise from "@/lib/mongodb";
import { getSessionUser } from "@/lib/auth";
import { getBaseUrl, isLinkExpired } from "@/lib/validators";
import { NextResponse } from "next/server";

function getRangeStart(range) {
  const now = Date.now();
  if (range === "7d") return new Date(now - 7 * 24 * 60 * 60 * 1000);
  if (range === "30d") return new Date(now - 30 * 24 * 60 * 60 * 1000);
  if (range === "90d") return new Date(now - 90 * 24 * 60 * 60 * 1000);
  return null;
}

function countByField(items, field) {
  const map = new Map();
  for (const item of items) {
    const key = item[field] || "Unknown";
    map.set(key, (map.get(key) || 0) + 1);
  }
  return Array.from(map.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

export async function GET(request) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const range = searchParams.get("range") || "30d";
    const rangeStart = getRangeStart(range);

    const client = await clientPromise;
    const db = client.db("bitlinks");

    const userLinks = await db
      .collection("url")
      .find({ userId: session.sub })
      .sort({ createdAt: -1 })
      .toArray();

    const totalLinks = userLinks.length;
    const expiredLinks = userLinks.filter((l) => isLinkExpired(l)).length;
    const activeLinks = userLinks.filter((l) => l.active !== false && !isLinkExpired(l)).length;
    const totalClicksFromLinks = userLinks.reduce((sum, l) => sum + (l.clicks || 0), 0);

    const linkIds = userLinks.map((l) => String(l._id));
    const clickFilter = { linkId: { $in: linkIds } };
    if (rangeStart) {
      clickFilter.timestamp = { $gte: rangeStart };
    }

    const clicks = linkIds.length
      ? await db.collection("clicks").find(clickFilter).sort({ timestamp: -1 }).toArray()
      : [];

    const uniqueVisitors = new Set(clicks.map((c) => c.visitorHash).filter(Boolean)).size;

    // Group clicks by day (YYYY-MM-DD)
    const dayMap = new Map();
    for (const click of clicks) {
      const d = new Date(click.timestamp);
      if (Number.isNaN(d.getTime())) continue;
      const key = d.toISOString().slice(0, 10);
      dayMap.set(key, (dayMap.get(key) || 0) + 1);
    }
    const clicksOverTime = Array.from(dayMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, count]) => ({ date, clicks: count }));

    const baseUrl = getBaseUrl(request);
    const recentLinks = userLinks.slice(0, 5).map((doc) => ({
      id: String(doc._id),
      url: doc.url,
      shorturl: doc.shorturl,
      shortLink: `${baseUrl}/${doc.shorturl}`,
      active: doc.active !== false,
      expired: isLinkExpired(doc),
      clicks: doc.clicks || 0,
      createdAt: doc.createdAt || null,
    }));

    const topLinks = [...userLinks]
      .sort((a, b) => (b.clicks || 0) - (a.clicks || 0))
      .slice(0, 5)
      .map((doc) => ({
        id: String(doc._id),
        url: doc.url,
        shorturl: doc.shorturl,
        shortLink: `${baseUrl}/${doc.shorturl}`,
        clicks: doc.clicks || 0,
      }));

    const recentActivity = clicks.slice(0, 8).map((c) => ({
      id: String(c._id),
      shorturl: c.shorturl || "",
      device: c.device || "Desktop",
      browser: c.browser || "Other",
      os: c.os || "Other",
      referrer: c.referrer || "Direct",
      timestamp: c.timestamp,
    }));

    return NextResponse.json({
      success: true,
      range,
      overview: {
        totalLinks,
        totalClicks: totalClicksFromLinks,
        rangeClicks: clicks.length,
        uniqueVisitors,
        activeLinks,
        expiredLinks,
      },
      clicksOverTime,
      devices: countByField(clicks, "device"),
      browsers: countByField(clicks, "browser"),
      operatingSystems: countByField(clicks, "os"),
      referrers: countByField(clicks, "referrer").slice(0, 8),
      recentLinks,
      topLinks,
      recentActivity,
    });
  } catch (error) {
    console.error("Analytics error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load analytics." },
      { status: 500 }
    );
  }
}
