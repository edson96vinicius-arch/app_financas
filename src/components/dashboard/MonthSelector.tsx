"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getMonthName } from "@/lib/utils"

interface MonthSelectorProps {
  month: number
  year: number
}

export function MonthSelector({ month, year }: MonthSelectorProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  function navigate(delta: number) {
    let m = month + delta
    let y = year
    if (m > 12) { m = 1; y++ }
    if (m < 1) { m = 12; y-- }
    const params = new URLSearchParams(searchParams.toString())
    params.set("month", String(m))
    params.set("year", String(y))
    router.push(`?${params.toString()}`)
  }

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8"
        onClick={() => navigate(-1)}
        style={{ color: "var(--muted-foreground)" }}
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>
      <span className="text-sm font-semibold capitalize min-w-36 text-center" style={{ color: "var(--foreground)" }}>
        {getMonthName(month, year)}
      </span>
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8"
        onClick={() => navigate(1)}
        style={{ color: "var(--muted-foreground)" }}
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  )
}
