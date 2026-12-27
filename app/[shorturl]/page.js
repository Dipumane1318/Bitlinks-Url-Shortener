import crypto from "crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import clientPromise from "@/lib/mongodb.js";
import { parseUserAgent, parseReferrer } from "@/lib/user-agent";
import { isLinkExpired } from "@/lib/validators";

export default async function Page({ params }) {
  const shorturl = (await params).shorturl;

  const client = await clientPromise;
  const db = client.db("bitlinks");
  const collection = db.collection("url");

  const doc = await collection.findOne({ shorturl });

  if (!doc || doc.active === false || isLinkExpired(doc)) {
    redirect(process.env.NEXT_PUBLIC_HOST || "/");
  }

  // Record real click analytics without blocking redirect on non-critical errors
  try {
    const hdrs = await headers();
    const userAgent = hdrs.get("user-agent") || "";
    const referrerHeader = hdrs.get("referer") || "";
    const forwardedFor = hdrs.get("x-forwarded-for") || "";
    const ip = forwardedFor.split(",")[0].trim() || "unknown";

    const { device, browser, os } = parseUserAgent(userAgent);
    const referrer = parseReferrer(referrerHeader);
    const visitorHash = crypto
      .createHash("sha256")
      .update(`${ip}|${userAgent}`)
      .digest("hex")
      .slice(0, 16);

    await Promise.all([
      collection.updateOne(
        { _id: doc._id },
        { $inc: { clicks: 1 }, $set: { lastClickedAt: new Date() } }
      ),
      db.collection("clicks").insertOne({
        linkId: String(doc._id),
        shorturl: doc.shorturl,
        userId: doc.userId || null,
        device,
        browser,
        os,
        referrer,
        visitorHash,
        timestamp: new Date(),
      }),
    ]);
  } catch (err) {
    console.error("Failed to record click analytics:", err);
  }

  redirect(doc.url);
}
