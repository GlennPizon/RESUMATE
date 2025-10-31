"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function VerifyEmailPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const emailQuery = searchParams?.get("email") ?? ""
  const [email, setEmail] = useState<string>(emailQuery)
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [lastSentAt, setLastSentAt] = useState<number | null>(null)

  useEffect(() => {
    if (emailQuery) setEmail(emailQuery)
  }, [emailQuery])

  const handleResend = async (e?: React.FormEvent) => {
    e?.preventDefault()
    setError(null)
    setMessage(null)

    if (!email) {
      setError("Please provide your email address.")
      return
    }

    // simple throttle: 30s between resends
    if (lastSentAt && Date.now() - lastSentAt < 30_000) {
      setError("Please wait a moment before resending the email.")
      return
    }

    setIsLoading(true)
    try {
      const supabase = createClient()
      const { error: sendError } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo:
            process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || `${window.location.origin}/auth/callback`,
        },
      })

      if (sendError) throw sendError

      setMessage("Verification email sent. Check your inbox (and spam folder).")
      setLastSentAt(Date.now())
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to send verification email.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center p-6 md:p-10 bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="w-full max-w-md">
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-center mb-4">
            <div className="flex items-center gap-2">
              <div className="h-10 w-10 rounded-lg bg-blue-600 flex items-center justify-center">
                <svg
                  className="h-6 w-6 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 12a4 4 0 10-8 0 4 4 0 008 0z M12 14v7"
                  />
                </svg>
              </div>
              <span className="text-2xl font-bold text-gray-900">Resumate</span>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Verify your email</CardTitle>
              <CardDescription>
                We sent a verification link to your email. Please click the link to complete registration.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleResend} className="flex flex-col gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="verify-email">Email</Label>
                  <Input
                    id="verify-email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                {message && <p className="text-sm text-green-600">{message}</p>}
                {error && <p className="text-sm text-red-500">{error}</p>}

                <div className="flex flex-col gap-2">
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? "Sending..." : "Resend verification email"}
                  </Button>

                  <Button
                    variant="ghost"
                    onClick={() => router.push("/auth/login")}
                    className="w-full"
                    disabled={isLoading}
                  >
                    Back to Sign In
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <div className="text-center">
            <Link href="/support" className="text-sm text-gray-600 hover:text-gray-900 underline underline-offset-4">
              Contact support
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}