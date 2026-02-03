import { NextRequest, NextResponse } from "next/server";

const getAllowedOrigins = (requestOrigin: string, host: string | null) => {
  const allowed = new Set<string>([requestOrigin]);
  if (host) {
    const protocol = requestOrigin.startsWith("https") ? "https" : "http";
    allowed.add(`${protocol}://${host}`);
  }
  const baseUrl = process.env.NEXTAUTH_URL;
  if (!baseUrl) {
    return allowed;
  }
  try {
    allowed.add(new URL(baseUrl).origin);
    return allowed;
  } catch {
    return allowed;
  }
};

export const enforceSameOrigin = (request: NextRequest) => {
  const host = request.headers.get("host");
  const allowedOrigins = getAllowedOrigins(request.nextUrl.origin, host);

  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const source = origin || referer;

  if (!source) {
    return null;
  }
  if (source === "null") {
    return null;
  }

  try {
    const sourceUrl = new URL(source);
    const sourceOrigin = sourceUrl.origin;
    const hostName = host ? host.split(":")[0] : null;
    const matchesHost =
      hostName && sourceUrl.hostname.toLowerCase() === hostName.toLowerCase();
    if (!allowedOrigins.has(sourceOrigin) && !matchesHost) {
      return NextResponse.json(
        { error: "Solicitud no permitida." },
        { status: 403 }
      );
    }
  } catch {
    return null;
  }

  return null;
};
