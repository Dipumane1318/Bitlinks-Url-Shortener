export function parseUserAgent(ua = "") {
  const lower = ua.toLowerCase();

  let device = "Desktop";
  if (/ipad|tablet|playbook|silk/.test(lower)) {
    device = "Tablet";
  } else if (/mobile|iphone|ipod|android|blackberry|iemobile|opera mini/.test(lower)) {
    device = "Mobile";
  }

  let browser = "Other";
  if (lower.includes("edg/")) browser = "Edge";
  else if (lower.includes("opr/") || lower.includes("opera")) browser = "Opera";
  else if (lower.includes("chrome/") && !lower.includes("edg/")) browser = "Chrome";
  else if (lower.includes("firefox/")) browser = "Firefox";
  else if (lower.includes("safari/") && !lower.includes("chrome/")) browser = "Safari";

  let os = "Other";
  if (lower.includes("windows")) os = "Windows";
  else if (lower.includes("iphone") || lower.includes("ipad") || lower.includes("ipod")) os = "iOS";
  else if (lower.includes("android")) os = "Android";
  else if (lower.includes("mac os") || lower.includes("macintosh")) os = "macOS";
  else if (lower.includes("linux")) os = "Linux";

  return { device, browser, os };
}

export function parseReferrer(referrer = "") {
  if (!referrer) return "Direct";
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, "");
    return host || "Direct";
  } catch {
    return "Direct";
  }
}
