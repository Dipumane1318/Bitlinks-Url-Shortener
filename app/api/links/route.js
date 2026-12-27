import clientPromise from "@/lib/mongodb";
import { getSessionUser } from "@/lib/auth";
import { getBaseUrl, isLinkExpired } from "@/lib/validators";
import { NextResponse } from "next/server";

export async function GET(request) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = (searchParams.get("search") || "").trim();
    const status = (searchParams.get("status") || "all").toLowerCase();
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "10", 10) || 10));

    const client = await clientPromise;
    const db = client.db("bitlinks");
    const collection = db.collection("url");

    const filter = { userId: session.sub };
    const now = new Date();

    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ url: regex }, { shorturl: regex }, { title: regex }];
    }

    if (status === "active") {
      filter.active = { $ne: false };
      filter.$and = [
        ...(filter.$and || []),
        { $or: [{ expiresAt: null }, { expiresAt: { $exists: false } }, { expiresAt: { $gt: now } }] },
      ];
    } else if (status === "inactive") {
      filter.active = false;
    } else if (status === "expired") {
      filter.expiresAt = { $lte: now };
    }

    const total = await collection.countDocuments(filter);
    const docs = await collection
      .find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray();

    const baseUrl = getBaseUrl(request);
    const links = docs.map((doc) => ({
      id: String(doc._id),
      url: doc.url,
      shorturl: doc.shorturl,
      shortLink: `${baseUrl}/${doc.shorturl}`,
      title: doc.title || "",
      active: doc.active !== false,
      expired: isLinkExpired(doc),
      clicks: doc.clicks || 0,
      expiresAt: doc.expiresAt || null,
      createdAt: doc.createdAt || null,
      updatedAt: doc.updatedAt || null,
    }));

    return NextResponse.json({
      success: true,
      links,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error("List links error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load links." },
      { status: 500 }
    );
  }
}
