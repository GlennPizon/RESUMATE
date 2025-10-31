// ...existing code...
import { createMiddlewareClient } from "@supabase/auth-helpers-nextjs"
import { NextResponse, type NextRequest } from "next/server"

export async function middleware(request: NextRequest) {
  // create a NextResponse to allow the auth helper to attach cookies
  const response = NextResponse.next()

  // Create Supabase client that works inside Next.js middleware
  const supabase = createMiddlewareClient({ req: request, res: response })

  try {
    // Get current session (if any)
    const {
      data: { session },
    } = await supabase.auth.getSession()

    const pathname = request.nextUrl.pathname

    // Allow public routes under /auth, static assets and api/status
    const publicPaths = [
      "/auth/login",
      "/auth/register",
      "/auth/verify-email",
      "/auth/callback",
      "/auth/error",
      "/api/status",
    ]
    const isPublic = publicPaths.some((p) => pathname.startsWith(p)) ||
      pathname.startsWith("/_next/") ||
      pathname.match(/\.(?:svg|png|jpg|jpeg|gif|webp|css|js)$/)

    // If no session and path is protected, redirect to login
    if (!session && !isPublic) {
      return NextResponse.redirect(new URL("/auth/login", request.url))
    }

    // If session present, validate user record in users table for activity/role
    if (session?.user?.id) {
      const { data: userData, error: userError } = await supabase
        .from("users")
        .select("role, is_active")
        .eq("auth_id", session.user.id)
        .single()

      if (userError || !userData) {
        // If DB doesn't have the user yet, sign out and force re-login or handle via callback/webhook
        await supabase.auth.signOut()
        return NextResponse.redirect(new URL("/auth/login?error=user_not_found", request.url))
      }

      if (!userData.is_active) {
        await supabase.auth.signOut()
        return NextResponse.redirect(new URL("/auth/login?error=account_inactive", request.url))
      }

      // Role-based route protection
      if (pathname.startsWith("/admin") && userData.role !== "admin") {
        return NextResponse.redirect(new URL("/dashboard", request.url))
      }

      if (pathname.startsWith("/hr") && userData.role !== "hr" && userData.role !== "admin") {
        return NextResponse.redirect(new URL("/dashboard", request.url))
      }

      // Additional route rules can be added here
    }

    return response
  } catch (err) {
    console.error("Middleware error:", err)
    // On unexpected error, redirect to login with generic error
    return NextResponse.redirect(new URL("/auth/login?error=middleware_error", request.url))
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for static files and the auth API endpoints that must remain public.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|css|js)$).*)",
  ],
}
// ...existing code...