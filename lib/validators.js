import crypto from "crypto";

const RESERVED_SLUGS = new Set([
  "api",
  "login",
  "register",
  "forgot-password",
  "reset-password",
  "dashboard",
  "shorten",
  "about",
  "contact",
  "github",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
]);

export function normalizeUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function validateAlias(alias) {
  if (!alias || typeof alias !== "string") {
    return { valid: false, message: "Alias is required." };
  }
  const clean = alias.trim().toLowerCase();
  if (clean.length < 3 || clean.length > 40) {
    return { valid: false, message: "Alias must be between 3 and 40 characters." };
  }
  if (!/^[a-z0-9-_]+$/.test(clean)) {
    return {
      valid: false,
      message: "Alias can only contain lowercase letters, numbers, hyphens, and underscores.",
    };
  }
  if (RESERVED_SLUGS.has(clean)) {
    return { valid: false, message: "This alias is reserved. Please choose another." };
  }
  return { valid: true, value: clean };
}

export function generateShortCode(length = 6) {
  const alphabet = "abcdefghijkmnpqrstuvwxyz23456789";
  const bytes = crypto.randomBytes(length);
  let result = "";
  for (let i = 0; i < length; i++) {
    result += alphabet[bytes[i] % alphabet.length];
  }
  return result;
}

export function isValidEmail(email) {
  if (!email || typeof email !== "string") return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isLinkExpired(link) {
  if (!link?.expiresAt) return false;
  const exp = new Date(link.expiresAt);
  return !Number.isNaN(exp.getTime()) && exp.getTime() < Date.now();
}

export function getBaseUrl(request) {
  if (process.env.NEXT_PUBLIC_HOST) {
    return process.env.NEXT_PUBLIC_HOST.replace(/\/+$/, "");
  }
  if (request) {
    const url = new URL(request.url);
    return `${url.protocol}//${url.host}`;
  }
  return "http://localhost:3000";
}
