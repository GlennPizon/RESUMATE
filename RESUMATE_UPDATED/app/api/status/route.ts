import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  const url = new URL(request.url)
  const detailed = url.searchParams.get("detailed") === "true"

  const result: {
    status: "ok" | "degraded" | "down"
    timestamp: string
    checks: Record<string, any>
  } = {
    status: "ok",
    timestamp: new Date().toISOString(),
    checks: {}
  }

  try {
    const supabase = await createClient()

    // Basic DB connectivity + row count (fast head query)
    const { error: dbError, count } = await supabase
      .from("users")
      .select("id", { head: true, count: "exact" })

    result.checks.db = {
      ok: !dbError,
      // include count only when detailed requested or on error
      user_count: detailed || !!dbError ? count ?? null : undefined,
      error: dbError ? dbError.message || dbError : undefined
    }

    if (dbError) {
      result.status = "down"
    }

    // Optionally run a lightweight query to verify write/update (degraded if fails)
    if (result.status === "ok") {
      try {
        // lightweight transaction: create & rollback via a test insert into usage_tracking (non-destructive)
        // If table exists and inserts allowed this helps verify write capability.
        const testRow = {
          user_id: null,
          month_year: `healthcheck-${Date.now()}`,
          resumes_analyzed: 0,
          job_analyses_performed: 0,
          feedback_requests: 0
        }
        const { error: insertErr } = await supabase.from("usage_tracking").insert(testRow).select().limit(1)
        if (insertErr) {
          // mark degraded if write not permitted
          result.checks.write = { ok: false, error: insertErr.message || insertErr }
          result.status = "degraded"
        } else {
          result.checks.write = { ok: true }
          // cleanup the test row if insert success
          try {
            await supabase
              .from("usage_tracking")
              .delete()
              .eq("month_year", testRow.month_year)
          } catch {
            /* noop */
          }
        }
      } catch (e) {
        result.checks.write = { ok: false, error: (e as Error).message || e }
        result.status = "degraded"
      }
    }

    // Add a lightweight check for Supabase Auth service availability by attempting a harmless call
    try {
      // auth.getUser requires a session; instead call a harmless RPC/info endpoint if available.
      // Fallback: attempt to read one small row from system_settings (if present)
      const { error: settingsErr, data: settingsData } = await supabase
        .from("system_settings")
        .select("id,setting_key")
        .limit(1)

      result.checks.auth_like = {
        ok: !settingsErr,
        sample: detailed ? settingsData ?? null : undefined,
        error: settingsErr ? settingsErr.message || settingsErr : undefined
      }

      if (settingsErr) {
        result.status = result.status === "down" ? "down" : "degraded"
      }
    } catch (e) {
      result.checks.auth_like = { ok: false, error: (e as Error).message || e }
      result.status = result.status === "down" ? "down" : "degraded"
    }

    // final response code mapping
    const statusCode = result.status === "ok" ? 200 : result.status === "degraded" ? 200 : 503
    // remove undefined fields for cleanliness
    if (!detailed) {
      // strip values we only include when detailed is true
      Object.keys(result.checks).forEach((k) => {
        const entry = result.checks[k]
        if (entry && typeof entry === "object") {
          Object.keys(entry).forEach((key) => {
            if (entry[key] === undefined) delete entry[key]
          })
        }
      })
    }

    return NextResponse.json(result, { status: statusCode })
  } catch (err) {
    const payload = {
      status: "down",
      timestamp: new Date().toISOString(),
      checks: {
        error: (err as Error).message || String(err)
      }
    }
    return NextResponse.json(payload, { status: 503 })
  }
}