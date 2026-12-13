import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { profileSlug } from "@/app/kids/data";
import { updateSession } from "@/utils/supabase/proxy";

const CACHE_HEADERS = ["cache-control", "expires", "pragma"];

export async function proxy(request: NextRequest) {
  const supabaseResponse = await updateSession(request);
  const match = request.nextUrl.pathname.match(/^\/kids\/([^/]+)\/?$/);

  if (match && match[1] !== profileSlug) {
    const notFoundResponse = NextResponse.rewrite(
      new URL("/_not-found", request.url),
      { status: 404 },
    );

    supabaseResponse.cookies
      .getAll()
      .forEach(({ name, value, ...options }) =>
        notFoundResponse.cookies.set(name, value, options),
      );
    CACHE_HEADERS.forEach((header) => {
      const value = supabaseResponse.headers.get(header);
      if (value) notFoundResponse.headers.set(header, value);
    });

    return notFoundResponse;
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Run on every request except static assets, image optimization and the
     * favicon, so the Supabase session cookie stays fresh.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
