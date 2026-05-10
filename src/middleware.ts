import { NextResponse } from "next/server";
import { safeDecodeURIComponent } from "@/lib/url";

export function middleware() {
  return NextResponse.next();
}

export function readFruitSlug(pathname: string): string | null {
  const match = pathname.match(/^\/fruits\/([^/]+)$/);
  return match?.[1] ? safeDecodeURIComponent(match[1]) : null;
}

export function readGraphFocus(url: URL): string | null {
  const focus = url.searchParams.get("focus");
  return focus ? safeDecodeURIComponent(focus) : null;
}

export const config = {
  matcher: ["/fruits/:path*", "/graph"],
};
