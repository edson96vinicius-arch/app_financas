import { createClient } from "@/lib/supabase/server"
import { MonthlyBarChart } from "@/components/reports/MonthlyBarChart"
import { MonthlySummaryTable } from "@/components/reports/MonthlySummaryTable"
import type { MonthlySummary } from "@/types"

export default async function ReportsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const now = new Date()
  const months: MonthlySummary[] = []

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const month = d.getMonth() + 1
    const year = d.getFullYear()
    const startDate = `${year}-${String(month).padStart(2, "0")}-01`
    const endDate = new Date(year, month, 0).toISOString().split("T")[0]

    const { data: transactions } = await supabase
      .from("transactions")
      .select("amount, type")
      .eq("user_id", user!.id)
      .gte("date", startDate)
      .lte("date", endDate)

    const txs = transactions ?? []
    const income = txs.filter((t) => t.type === "income").reduce((s, t) => s + Number(t.amount), 0)
    const expense = txs.filter((t) => t.type === "expense").reduce((s, t) => s + Number(t.amount), 0)

    months.push({ month, year, income, expense, balance: income - expense })
  }

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <h1 className="text-xl font-bold" style={{ color: "var(--foreground)" }}>Relatórios</h1>
      <MonthlyBarChart data={months} />
      <MonthlySummaryTable data={months} />
    </div>
  )
}
