import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
  const startTime = Date.now()
  const status = {
    timestamp: new Date().toISOString(),
    services: {
      api: {
        status: "operational",
        responseTime: 0,
      },
      database: {
        status: "unknown",
        responseTime: 0,
        error: null as string | null,
      },
      supabase: {
        status: "unknown",
        responseTime: 0,
        error: null as string | null,
      },
    },
    overall: "operational" as "operational" | "degraded" | "down",
  }

  // Check API response time
  status.services.api.responseTime = Date.now() - startTime

  // Check Supabase connection
  try {
    const dbStartTime = Date.now()
    const supabase = await createClient()

    // Try to query a simple table or perform a health check
    const { error } = await supabase.from("profiles").select("count", { count: "exact", head: true })

    status.services.database.responseTime = Date.now() - dbStartTime
    status.services.supabase.responseTime = Date.now() - dbStartTime

    if (error) {
      status.services.database.status = "degraded"
      status.services.database.error = error.message
      status.services.supabase.status = "degraded"
      status.services.supabase.error = error.message
      status.overall = "degraded"
    } else {
      status.services.database.status = "operational"
      status.services.supabase.status = "operational"
    }
  } catch (error) {
    status.services.database.status = "down"
    status.services.database.error = error instanceof Error ? error.message : "Unknown error"
    status.services.supabase.status = "down"
    status.services.supabase.error = error instanceof Error ? error.message : "Unknown error"
    status.overall = "down"
  }

  return NextResponse.json(status)
}
