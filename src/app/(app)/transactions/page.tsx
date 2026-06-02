import { Suspense } from "react"
import { createClient } from "@/lib/supabase/server"
import { TransactionList } from "@/components/transactions/TransactionList"
import { TransactionFilters } from "@/components/transactions/TransactionFilters"

interface PageProps {
  searchParams: Promise<{
    month?: string
    year?: string
    type?: string
    category?: string
    page?: string
  }>
}

const PAGE_SIZE = 20

export default async function TransactionsPage({ searchParams }: PageProps) {
  const params = await searchParams
  const now = new Date()
  const month = parseInt(params.month ?? String(now.getMonth() + 1))
  const year = parseInt(params.year ?? String(now.getFullYear()))
  const typeFilter = params.type ?? ""
  const categoryFilter = params.category ?? ""
  const page = parseInt(params.page ?? "1")

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const startDate = `${year}-${String(month).padStart(2, "0")}-01`
  const endDate = new Date(year, month, 0).toISOString().split("T")[0]

  let query = supabase
    .from("transactions")
    .select("*, category:categories(*)", { count: "exact" })
    .eq("user_id", user!.id)
    .gte("date", startDate)
    .lte("date", endDate)
    .order("date", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1)

  if (typeFilter) query = query.eq("type", typeFilter)
  if (categoryFilter) query = query.eq("category_id", categoryFilter)

  const { data: transactions } = await query

  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .or("user_id.is.null,user_id.eq." + user!.id)
    .order("name")

  return (
    <div className="flex flex-col gap-4 p-4 md:p-6">
      <h1 className="text-xl font-bold" style={{ color: "var(--foreground)" }}>Transações</h1>

      <Suspense>
        <TransactionFilters
          month={month}
          year={year}
          categories={categories ?? []}
          currentType={typeFilter}
          currentCategoryId={categoryFilter}
        />
      </Suspense>

      <TransactionList
        transactions={transactions ?? []}
        categories={categories ?? []}
      />
    </div>
  )
}
