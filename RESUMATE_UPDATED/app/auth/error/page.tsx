import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { useSearchParams } from 'next/navigation'

const errorMessages = {
  missing_code: 'Authentication code is missing. Please try logging in again.',
  auth_failed: 'Authentication failed. Please check your credentials and try again.',
  user_not_found: 'User account not found. Please register or contact support.',
  db_error: 'A database error occurred. Please try again later.',
  account_inactive: 'Your account is currently inactive. Please contact support.',
  system_error: 'A system error occurred. Please try again later.',
  default: 'Sorry, something went wrong during authentication. Please try again.'
}

export default function AuthErrorPage() {
  const searchParams = useSearchParams()
  const errorType = searchParams.get('error') || 'default'
  const errorMessage = errorMessages[errorType as keyof typeof errorMessages] || errorMessages.default

  return (
    <div className="flex min-h-screen w-full items-center justify-center p-6 md:p-10 bg-gradient-to-br from-red-50 to-orange-100">
      <div className="w-full max-w-sm">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl text-red-600">Authentication Error</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                {errorMessage}
              </p>
              <div className="space-y-3">
                <Link
                  href="/auth/login"
                  className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 h-10 px-4 py-2 w-full"
                >
                  Back to Sign In
                </Link>
                {(errorType === 'account_inactive' || errorType === 'user_not_found') && (
                  <Link
                    href="/support"
                    className="inline-flex items-center justify-center rounded-md text-sm font-medium border border-gray-200 bg-white hover:bg-gray-50 h-10 px-4 py-2 w-full"
                  >
                    Contact Support
                  </Link>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}