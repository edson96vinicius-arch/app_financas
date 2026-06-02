import { Suspense } from "react"
import { createClient } from "@/lib/supabase/server"
import { SummaryCards } from "@/components/dashboard/SummaryCards"
import { CategoryPieChart } from "@/components/dashboard/CategoryPieChart"
import { RecentTransactions } from "@/components/dashboard/RecentTransactions"
import { MonthSelector } from "@/components/dashboard/MonthSelector"

interface PageProps {
  searchParams: Promise<{ month?: string; year?: string }>
}

export default async function DashboardPage({ searchParams }: PageProps) {
  const params = await searchParams
  const now = new Date()
  const month = parseInt(params.month ?? String(now.getMonth() + 1))
  const year = parseInt(params.year ?? String(now.getFullYear()))

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const startDate = `${year}-${String(month).padStart(2, "0")}-01`
  const endDate = new Date(year, month, 0).toISOString().split("T")[0]

  const { data: transactions } = await supabase
    .from("transactions")
    .select("*, category:categories(*)")
    .eq("user_id", user!.id)
    .gte("date", startDate)
    .lte("date", endDate)
    .order("date", { ascending: false })

  const txs = transactions ?? []

  const income = txs.filter((t) => t.type === "income").reduce((s, t) => s + Number(t.amount), 0)
  const expense = txs.filter((t) => t.type === "expense").reduce((s, t) => s + Number(t.amount), 0)
  const balance = income - expense

  // Group expenses by category for pie chart
  const categoryMap = new Map<string, { category: typeof txs[0]["category"]; total: number }>()
  txs
    .filter((t) => t.type === "expense" && t.category)
    .forEach((t) => {
      const key = t.category_id
      const existing = categoryMap.get(key)
      if (existing) {
        existing.total += Number(t.amount)
      } else {
        categoryMap.set(key, { category: t.category, total: Number(t.amount) })
      }
    })

  const categoryData = Array.from(categoryMap.values()).sort((a, b) => b.total - a.total)
  const recentTxs = txs.slice(0, 5)

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold" style={{ color: "var(--foreground)" }}>Dashboard</h1>
        <Suspense>
          <MonthSelector month={month} year={year} />
        </Suspense>
      </div>

      <SummaryCards income={income} expense={expense} balance={balance} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <CategoryPieChart data={categoryData} />
        <RecentTransactions transactions={recentTxs} />
      </div>
    </div>
  )
}
