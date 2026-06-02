"use client"

import { useRouter, useSearchParams } from "next/navigation"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { MonthSelector } from "@/components/dashboard/MonthSelector"
import type { Category } from "@/types"

interface TransactionFiltersProps {
  month: number
  year: number
  categories: Category[]
  currentType: string
  currentCategoryId: string
}

export function TransactionFilters({
  month,
  year,
  categories,
  currentType,
  currentCategoryId,
}: TransactionFiltersProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  function setParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value === "all" || value === "") {
      params.delete(key)
    } else {
      params.set(key, value)
    }
    router.push(`?${params.toString()}`)
  }

  const selectStyle = {
    background: "var(--card)",
    borderColor: "var(--border)",
    color: "var(--foreground)",
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <MonthSelector month={month} year={year} />

      <Select value={currentType || "all"} onValueChange={(v) => setParam("type", v)}>
        <SelectTrigger className="w-36" style={selectStyle}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent style={{ background: "var(--card)", borderColor: "var(--border)" }}>
          <SelectItem value="all" style={{ color: "var(--foreground)" }}>Todos</SelectItem>
          <SelectItem value="income" style={{ color: "var(--foreground)" }}>Receitas</SelectItem>
          <SelectItem value="expense" style={{ color: "var(--foreground)" }}>Despesas</SelectItem>
        </SelectContent>
      </Select>

      <Select value={currentCategoryId || "all"} onValueChange={(v) => setParam("category", v)}>
        <SelectTrigger className="w-44" style={selectStyle}>
          <SelectValue placeholder="Categoria" />
        </SelectTrigger>
        <SelectContent style={{ background: "var(--card)", borderColor: "var(--border)" }}>
          <SelectItem value="all" style={{ color: "var(--foreground)" }}>Todas as categorias</SelectItem>
          {categories.map((c) => (
            <SelectItem key={c.id} value={c.id} style={{ color: "var(--foreground)" }}>
              {c.icon} {c.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
