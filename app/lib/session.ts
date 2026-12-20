import "server-only";
import { NextRequest, NextResponse } from "next/server";

export const ACCESS = "session_access_token";
export const REFRESH = "session_refresh_token";
export const api = process.env.NEXT_PUBLIC_API_HOST || "http://localhost:8000";
export const origin = process.env.WEB_ORIGIN || "http://127.0.0.1:3000";
const local = ["127.0.0.1", "localhost"].includes(new URL(origin).hostname);
const dev = process.env.NODE_ENV === "development" || process.env.BNB_ALLOW_HTTP === "1";
export const secure = !(local && dev && origin.startsWith("http://"));

export function trusted(request: NextRequest) {
  const source = request.headers.get("origin");
  return source === origin && request.headers.get("x-bnb-request") === "1";
}

export function setSession(response: NextResponse, access = "", refresh = "") {
  const options = { httpOnly: true, secure, sameSite: "lax" as const, path: "/" };
  response.cookies.set(ACCESS, access, { ...options, maxAge: access ? 540 : 0 });
  response.cookies.set(REFRESH, refresh, { ...options, maxAge: refresh ? 604800 : 0 });
  response.cookies.delete("session_userid");
}

export function backend(path: string, init: RequestInit = {}) {
  if (secure && (!api.startsWith("https://") || !origin.startsWith("https://"))) {
    throw new Error("Set HTTPS origins or explicitly enable loopback development.");
  }
  return fetch(new URL(path, api), {
    ...init, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(15000),
  });
}
