import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { getSessionUser } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ authenticated: false, user: null }, { status: 200 });
    }

    const client = await clientPromise;
    const db = client.db("bitlinks");
    const user = await db.collection("users").findOne(
      { _id: new ObjectId(session.sub) },
      { projection: { passwordHash: 0 } }
    );

    if (!user) {
      return NextResponse.json({ authenticated: false, user: null }, { status: 200 });
    }

    return NextResponse.json({
      authenticated: true,
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        avatar: user.avatar || "",
        preferences: user.preferences || { theme: "system" },
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Get me error:", error);
    return NextResponse.json({ authenticated: false, user: null }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
    }

    const body = await request.json();
    const updates = { updatedAt: new Date() };

    if (typeof body.name === "string") {
      const cleanName = body.name.trim();
      if (cleanName.length < 2) {
        return NextResponse.json(
          { success: false, message: "Name must be at least 2 characters." },
          { status: 400 }
        );
      }
      updates.name = cleanName;
    }

    if (typeof body.avatar === "string") {
      updates.avatar = body.avatar.trim();
    }

    if (body.preferences && typeof body.preferences === "object") {
      const theme = body.preferences.theme;
      if (["light", "dark", "system"].includes(theme)) {
        updates["preferences.theme"] = theme;
      }
    }

    const client = await clientPromise;
    const db = client.db("bitlinks");
    await db
      .collection("users")
      .updateOne({ _id: new ObjectId(session.sub) }, { $set: updates });

    const updated = await db.collection("users").findOne(
      { _id: new ObjectId(session.sub) },
      { projection: { passwordHash: 0 } }
    );

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully.",
      user: {
        id: String(updated._id),
        name: updated.name,
        email: updated.email,
        avatar: updated.avatar || "",
        preferences: updated.preferences || { theme: "system" },
        createdAt: updated.createdAt,
      },
    });
  } catch (error) {
    console.error("Update me error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to update profile." },
      { status: 500 }
    );
  }
}
