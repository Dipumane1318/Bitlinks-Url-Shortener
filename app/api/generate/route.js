import clientPromise from "@/lib/mongodb.js";
import { getSessionUser } from "@/lib/auth";
import {
  normalizeUrl,
  validateAlias,
  generateShortCode,
  getBaseUrl,
} from "@/lib/validators";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const body = await request.json();
    const normalizedUrl = normalizeUrl(body.url);
    if (!normalizedUrl) {
      return NextResponse.json(
        { success: false, error: true, message: "Please enter a valid http:// or https:// URL." },
        { status: 400 }
      );
    }

    const session = await getSessionUser();
    const client = await clientPromise;
    const db = client.db("bitlinks");
    const collection = db.collection("url");

    let shorturl = "";
    const rawAlias = typeof body.shorturl === "string" ? body.shorturl.trim() : "";

    if (rawAlias) {
      const check = validateAlias(rawAlias);
      if (!check.valid) {
        return NextResponse.json(
          { success: false, error: true, message: check.message },
          { status: 400 }
        );
      }
      shorturl = check.value;
      const existing = await collection.findOne({ shorturl });
      if (existing) {
        return NextResponse.json(
          { success: false, error: true, message: "This short alias is already taken." },
          { status: 409 }
        );
      }
    } else {
      // Auto-generate a unique short code
      for (let i = 0; i < 6; i++) {
        const candidate = generateShortCode(6);
        const existing = await collection.findOne({ shorturl: candidate });
        if (!existing) {
          shorturl = candidate;
          break;
        }
      }
      if (!shorturl) {
        return NextResponse.json(
          { success: false, error: true, message: "Could not generate a unique code. Please try again." },
          { status: 500 }
        );
      }
    }

    let expiresAt = null;
    if (body.expiresAt) {
      const parsedDate = new Date(body.expiresAt);
      if (Number.isNaN(parsedDate.getTime())) {
        return NextResponse.json(
          { success: false, error: true, message: "Invalid expiration date." },
          { status: 400 }
        );
      }
      expiresAt = parsedDate;
    }

    const now = new Date();
    const doc = {
      url: normalizedUrl,
      shorturl,
      title: typeof body.title === "string" ? body.title.trim().slice(0, 120) : "",
      userId: session ? session.sub : null,
      active: true,
      clicks: 0,
      expiresAt,
      createdAt: now,
      updatedAt: now,
    };

    const result = await collection.insertOne(doc);
    const baseUrl = getBaseUrl(request);

    return NextResponse.json(
      {
        success: true,
        error: false,
        message: "URL generated successfully.",
        shorturl,
        shortLink: `${baseUrl}/${shorturl}`,
        link: {
          id: String(result.insertedId),
          url: doc.url,
          shorturl: doc.shorturl,
          shortLink: `${baseUrl}/${doc.shorturl}`,
          title: doc.title,
          active: doc.active,
          clicks: doc.clicks,
          expiresAt: doc.expiresAt,
          createdAt: doc.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Generate URL error:", error);
    return NextResponse.json(
      { success: false, error: true, message: "Server error while shortening URL." },
      { status: 500 }
    );
  }
}
