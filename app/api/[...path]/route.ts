import { NextRequest, NextResponse } from "next/server";
import { ACCESS, REFRESH, backend, trusted, setSession } from "@/app/lib/session";

const accountPaths = new Set([
  "login", "logout", "register", "verify", "verify/resend",
  "password/reset", "password/reset/confirm",
]);

async function forward(request: NextRequest) {
  const method = request.method;
  if (method !== "GET" && !trusted(request)) {
    return NextResponse.json({ detail: "Invalid request origin." }, { status: 403 });
  }
  const path = request.nextUrl.pathname.replace(/\/$/, "");
  const auth = path.startsWith("/api/auth/");
  const action = path.slice("/api/auth/".length);
  if (auth ? method !== "POST" || !accountPaths.has(action)
           : !/^\/api\/(properties|chat)(\/[a-zA-Z0-9_-]+)*$/.test(path)) {
    return new NextResponse(null, { status: 404 });
  }
  const access = request.cookies.get(ACCESS)?.value;
  const refresh = request.cookies.get(REFRESH)?.value;
  const headers = new Headers({ Accept: "application/json" });
  if (!auth && access) headers.set("Authorization", "Bearer " + access);
  const type = request.headers.get("content-type");
  if (type) headers.set("Content-Type", type);
  const logout = auth && action === "logout";
  if (logout) headers.set("Content-Type", "application/json");
  const body = method === "GET" ? undefined : logout
    ? JSON.stringify({ refresh }) : await request.arrayBuffer();
  try {
    const result = await backend(path + "/" + request.nextUrl.search, { method, headers, body });
    if (logout) {
      const response = NextResponse.json({ success: true });
      setSession(response);
      return response;
    }
    const json = result.headers.get("content-type")?.includes("application/json");
    const data = json && result.status < 500 ? await result.json() : { detail: "Request failed." };
    if (auth && action === "login" && result.ok) {
      const response = NextResponse.json({ success: true });
      setSession(response, data.access, data.refresh);
      return response;
    }
    return NextResponse.json(data, {
      status: result.status, headers: { "Cache-Control": "private, no-store" },
    });
  } catch {
    const response = NextResponse.json({ detail: "Service unavailable." }, { status: 503 });
    if (logout) setSession(response);
    return response;
  }
}

export { forward as GET, forward as POST, forward as PATCH };
