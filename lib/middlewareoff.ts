import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function middleware(request: NextRequest) {
  // Only protect these routes
  const protectedPaths = ["/dashboard", "/onboarding", "/billing", "/settings"];
  const path = request.nextUrl.pathname;

  const isProtected = protectedPaths.some(
    (p) => path === p || path.startsWith(p + "/")
  );

  // ✅ allow public routes like /embed/*
  if (!isProtected) return NextResponse.next();

  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/onboarding/:path*", "/billing/:path*", "/settings/:path*"],
};




