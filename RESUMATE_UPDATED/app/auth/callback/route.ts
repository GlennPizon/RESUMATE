import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const requestUrl = new URL(request.url)
    const code = requestUrl.searchParams.get("code")
    const origin = requestUrl.origin

    if (!code) {
      return NextResponse.redirect(`${origin}/auth/login?error=missing_code`)
    }

    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (error) {
      console.error('Session exchange error:', error)
      return NextResponse.redirect(`${origin}/auth/login?error=auth_failed`)
    }

    // Get authenticated user
    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      console.error('User fetch error:', userError)
      return NextResponse.redirect(`${origin}/auth/login?error=user_not_found`)
    }

    // Get user data from users table
    const { data: userData, error: dbError } = await supabase
      .from("users")
      .select("role, is_active, subscription_tier")
      .eq("auth_id", user.id)
      .single()

    if (dbError) {
      console.error('Database error:', dbError)
      return NextResponse.redirect(`${origin}/auth/login?error=db_error`)
    }

    // Check if user is active
    if (!userData?.is_active) {
      await supabase.auth.signOut()
      return NextResponse.redirect(`${origin}/auth/login?error=account_inactive`)
    }

    // Update last login
    await supabase
      .from("users")
      .update({ last_login: new Date().toISOString() })
      .eq("auth_id", user.id)

    // Determine redirect based on role
    let redirectUrl: string
    switch (userData.role) {
      case 'admin':
        redirectUrl = '/admin'
        break
      case 'hr':
        redirectUrl = '/hr'
        break
      case 'recruiter':
        redirectUrl = '/recruiter'
        break
      default:
        redirectUrl = '/dashboard'
    }

    // Check subscription for premium features
    if (userData.subscription_tier === 'free' && 
        requestUrl.pathname.includes('/premium')) {
      redirectUrl = '/dashboard/upgrade'
    }

    return NextResponse.redirect(`${origin}${redirectUrl}`)

  } catch (error) {
    console.error('Callback handler error:', error)
    return NextResponse.redirect(`${origin}/auth/login?error=system_error`)
  }
}