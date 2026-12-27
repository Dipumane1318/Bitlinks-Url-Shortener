import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { getSessionUser } from "@/lib/auth";
import {
  normalizeUrl,
  validateAlias,
  getBaseUrl,
  isLinkExpired,
} from "@/lib/validators";
import { NextResponse } from "next/server";

function parseObjectId(id) {
  try {
    return new ObjectId(id);
  } catch {
    return null;
  }
}

export async function GET(request, { params }) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
    }

    const { id } = await params;
    const oid = parseObjectId(id);
    if (!oid) {
      return NextResponse.json({ success: false, message: "Invalid link ID." }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("bitlinks");
    const doc = await db.collection("url").findOne({ _id: oid, userId: session.sub });

    if (!doc) {
      return NextResponse.json({ success: false, message: "Link not found." }, { status: 404 });
    }

    const recentClicks = await db
      .collection("clicks")
      .find({ linkId: String(doc._id) })
      .sort({ timestamp: -1 })
      .limit(20)
      .toArray();

    const baseUrl = getBaseUrl(request);

    return NextResponse.json({
      success: true,
      link: {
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
      },
      recentClicks: recentClicks.map((c) => ({
        id: String(c._id),
        device: c.device || "Desktop",
        browser: c.browser || "Other",
        os: c.os || "Other",
        referrer: c.referrer || "Direct",
        timestamp: c.timestamp,
      })),
    });
  } catch (error) {
    console.error("Get link error:", error);
    return NextResponse.json({ success: false, message: "Unable to load link." }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
    }

    const { id } = await params;
    const oid = parseObjectId(id);
    if (!oid) {
      return NextResponse.json({ success: false, message: "Invalid link ID." }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("bitlinks");
    const collection = db.collection("url");

    const existing = await collection.findOne({ _id: oid, userId: session.sub });
    if (!existing) {
      return NextResponse.json({ success: false, message: "Link not found." }, { status: 404 });
    }

    const body = await request.json();
    const updates = { updatedAt: new Date() };

    if (typeof body.url === "string") {
      const normalized = normalizeUrl(body.url);
      if (!normalized) {
        return NextResponse.json({ success: false, message: "Invalid destination URL." }, { status: 400 });
      }
      updates.url = normalized;
    }

    if (typeof body.shorturl === "string" && body.shorturl.trim() !== existing.shorturl) {
      const check = validateAlias(body.shorturl);
      if (!check.valid) {
        return NextResponse.json({ success: false, message: check.message }, { status: 400 });
      }
      const taken = await collection.findOne({ shorturl: check.value, _id: { $ne: oid } });
      if (taken) {
        return NextResponse.json({ success: false, message: "This alias is already taken." }, { status: 409 });
      }
      updates.shorturl = check.value;
    }

    if (typeof body.title === "string") {
      updates.title = body.title.trim().slice(0, 120);
    }

    if (typeof body.active === "boolean") {
      updates.active = body.active;
    }

    if (body.expiresAt === null || body.expiresAt === "") {
      updates.expiresAt = null;
    } else if (body.expiresAt) {
      const parsed = new Date(body.expiresAt);
      if (Number.isNaN(parsed.getTime())) {
        return NextResponse.json({ success: false, message: "Invalid expiration date." }, { status: 400 });
      }
      updates.expiresAt = parsed;
    }

    await collection.updateOne({ _id: oid, userId: session.sub }, { $set: updates });
    const updated = await collection.findOne({ _id: oid });
    const baseUrl = getBaseUrl(request);

    return NextResponse.json({
      success: true,
      message: "Link updated successfully.",
      link: {
        id: String(updated._id),
        url: updated.url,
        shorturl: updated.shorturl,
        shortLink: `${baseUrl}/${updated.shorturl}`,
        title: updated.title || "",
        active: updated.active !== false,
        expired: isLinkExpired(updated),
        clicks: updated.clicks || 0,
        expiresAt: updated.expiresAt || null,
        createdAt: updated.createdAt || null,
        updatedAt: updated.updatedAt || null,
      },
    });
  } catch (error) {
    console.error("Update link error:", error);
    return NextResponse.json({ success: false, message: "Unable to update link." }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
    }

    const { id } = await params;
    const oid = parseObjectId(id);
    if (!oid) {
      return NextResponse.json({ success: false, message: "Invalid link ID." }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("bitlinks");
    const result = await db.collection("url").deleteOne({ _id: oid, userId: session.sub });

    if (result.deletedCount === 0) {
      return NextResponse.json({ success: false, message: "Link not found." }, { status: 404 });
    }

    await db.collection("clicks").deleteMany({ linkId: id });

    return NextResponse.json({
      success: true,
      message: "Link deleted successfully.",
    });
  } catch (error) {
    console.error("Delete link error:", error);
    return NextResponse.json({ success: false, message: "Unable to delete link." }, { status: 500 });
  }
}
