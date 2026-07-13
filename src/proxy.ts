import { NextRequest, NextResponse } from "next/server";
import { getSessionFromToken, SESSION_COOKIE } from "@/lib/auth";

// Proxy provides an early redirect for protected dashboard routes. The dashboard
// layout and every private API route also validate the session server-side.
export async function proxy(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", `${request.nextUrl.pathname}${request.nextUrl.search}`);

  if (!token) return NextResponse.redirect(loginUrl);

  try {
    const session = await getSessionFromToken(token);
    if (session) return NextResponse.next();
  } catch {
    // Treat lookup failures as an invalid session rather than exposing a protected page.
  }

  const response = NextResponse.redirect(loginUrl);
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
