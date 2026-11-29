import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { profileSlug } from "@/app/kids/data";

export function proxy(request: NextRequest) {
  const match = request.nextUrl.pathname.match(/^\/kids\/([^/]+)\/?$/);

  if (match && match[1] !== profileSlug) {
    return NextResponse.rewrite(new URL("/_not-found", request.url), {
      status: 404,
    });
  }
}

export const config = {
  matcher: "/kids/:path*",
};
