import clientPromise from "@/lib/mongodb";
import {
  hashPassword,
  createSessionToken,
  SESSION_COOKIE_NAME,
  getSessionCookieOptions,
} from "@/lib/auth";
import { isValidEmail } from "@/lib/validators";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (name.length < 2) {
      return NextResponse.json(
        { success: false, message: "Name must be at least 2 characters." },
        { status: 400 }
      );
    }
    if (!isValidEmail(email)) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { success: false, message: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("bitlinks");
    const users = db.collection("users");

    const existing = await users.findOne({ email });
    if (existing) {
      return NextResponse.json(
        { success: false, message: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const now = new Date();
    const newUser = {
      name,
      email,
      passwordHash,
      avatar: "",
      preferences: { theme: "system" },
      createdAt: now,
      updatedAt: now,
    };

    const result = await users.insertOne(newUser);
    const userDoc = { ...newUser, _id: result.insertedId };
    const token = createSessionToken(userDoc);

    const response = NextResponse.json(
      {
        success: true,
        message: "Account created successfully.",
        user: {
          id: String(userDoc._id),
          name: userDoc.name,
          email: userDoc.email,
          avatar: userDoc.avatar,
          preferences: userDoc.preferences,
          createdAt: userDoc.createdAt,
        },
      },
      { status: 201 }
    );
    response.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
    return response;
  } catch (error) {
    console.error("REGISTER API ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create account right now.",
      },
      { status: 500 }
    );
  }
}
