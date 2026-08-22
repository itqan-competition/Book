import createMiddleware from "next-intl/middleware";
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";

const intlMiddleware = createMiddleware(routing);

function stripLocale(pathname: string) {
  const segments = pathname.split("/").filter(Boolean);
  if (routing.locales.includes(segments[0] as (typeof routing.locales)[number])) {
    segments.shift();
  }
  return "/" + segments.join("/");
}

function getLocale(pathname: string) {
  const segments = pathname.split("/").filter(Boolean);
  if (routing.locales.includes(segments[0] as (typeof routing.locales)[number])) {
    return segments[0];
  }
  return routing.defaultLocale;
}

export default async function middleware(request: NextRequest) {
  const pathWithoutLocale = stripLocale(request.nextUrl.pathname);
  const isDashboardRoute = pathWithoutLocale.startsWith("/dashboard");
  const isLoginRoute = pathWithoutLocale.startsWith("/dashboard/login");

  const intlResponse = intlMiddleware(request);

  if (!isDashboardRoute || isLoginRoute) {
    return intlResponse;
  }

  const response = intlResponse ?? NextResponse.next();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const locale = getLocale(request.nextUrl.pathname);
    const loginUrl = new URL(`/${locale}/dashboard/login`, request.url);
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
