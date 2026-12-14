"use server"

import { httpClient } from "@/lib/axios/httpClient"
import { type IReport } from "@/types/report.types"
import { cookies } from "next/headers"

export const getReport = async (from: string, to: string) => httpClient.get<IReport>("/reports", { params: { from, to } })

/** CSV export for admins. Returns the file's text so the browser can save it. */
export const downloadReportCsvAction = async (kind: "appointments" | "payments", from: string, to: string) => {
  const cookieStore = await cookies()
  const cookieHeader = cookieStore.getAll().map((c) => `${c.name}=${c.value}`).join("; ")
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/reports/export/${kind}?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`,
      { headers: { Cookie: cookieHeader }, cache: "no-store" },
    )
    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as { message?: string } | null
      return { success: false as const, message: body?.message ?? "Couldn't export the file" }
    }
    const filename = /filename="([^"]+)"/.exec(res.headers.get("content-disposition") ?? "")?.[1] ?? `${kind}.csv`
    return { success: true as const, filename, csv: await res.text() }
  } catch {
    return { success: false as const, message: "Couldn't reach the server" }
  }
}
