// Session refresh, authentication guard, and onboarding guard called by src/proxy.ts.
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv } from "./env";

function redirectWithCookies(
  request: NextRequest,
  pathname: string,
  sourceResponse: NextResponse
): NextResponse {
  const redirectUrl = request.nextUrl.clone();
  redirectUrl.pathname = pathname;
  redirectUrl.search = "";
  const response = NextResponse.redirect(redirectUrl);
  sourceResponse.cookies.getAll().forEach((cookie) => {
    response.cookies.set(cookie.name, cookie.value, cookie);
  });
  return response;
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const { url, anonKey } = getSupabaseEnv();

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  // Do not run logic between createServerClient and auth.getUser() so token
  // refresh and cookie propagation remain consistent.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const isLoginRoute = pathname === "/login" || pathname.startsWith("/login/");

  if (!user) {
    if (!isLoginRoute) {
      return redirectWithCookies(request, "/login", supabaseResponse);
    }
    return supabaseResponse;
  }

  // Enforce onboarding (full_name + rules_accepted_at) for every protected route.
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, rules_accepted_at")
    .eq("id", user.id)
    .single();

  const isOnboarded = Boolean(
    profile?.full_name?.trim() && profile?.rules_accepted_at
  );

  if (isLoginRoute) {
    return redirectWithCookies(
      request,
      isOnboarded ? "/" : "/onboarding",
      supabaseResponse
    );
  }

  const isOnboardingRoute = pathname === "/onboarding";
  const isRulesRoute = pathname === "/rules";

  if (!isOnboarded && !isOnboardingRoute && !isRulesRoute) {
    return redirectWithCookies(request, "/onboarding", supabaseResponse);
  }

  if (isOnboarded && isOnboardingRoute) {
    return redirectWithCookies(request, "/", supabaseResponse);
  }

  return supabaseResponse;
}
