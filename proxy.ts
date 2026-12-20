import { NextRequest, NextResponse } from "next/server";
import { ACCESS, REFRESH, backend, origin, secure, setSession, trusted } from "./app/lib/session";

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (secure && (!origin.startsWith("https://") || request.nextUrl.protocol !== "https:")) {
    return new NextResponse("HTTPS required", { status: 403 });
  }
  if (request.method !== "GET" && request.method !== "HEAD" && !trusted(request)) {
    return new NextResponse("Invalid request origin", { status: 403 });
  }
  const refresh = request.cookies.get(REFRESH)?.value;
  if (!refresh || request.cookies.has(ACCESS) || path.startsWith("/api/auth/")) {
    return NextResponse.next();
  }
  const result = await backend("/api/auth/token/refresh/", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
  });
  if (!result.ok) {
    // A concurrent request may have already rotated these cookies.
    return NextResponse.next();
  }
  const tokens = await result.json();
  request.cookies.set(ACCESS, tokens.access);
  request.cookies.set(REFRESH, tokens.refresh);
  const response = NextResponse.next({ request: { headers: request.headers } });
  setSession(response, tokens.access, tokens.refresh);
  return response;
}

export const config = { matcher: ["/((?!_next/|favicon.ico|.*\\..*).*)"] };
