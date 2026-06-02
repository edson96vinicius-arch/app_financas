import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCurrency, formatDate } from "@/lib/utils"
import type { Transaction } from "@/types"

interface RecentTransactionsProps {
  transactions: Transaction[]
}

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  return (
    <Card style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base" style={{ color: "var(--foreground)" }}>
          Transações recentes
        </CardTitle>
        <Link
          href="/transactions"
          className="text-xs underline"
          style={{ color: "var(--primary)" }}
        >
          Ver todas
        </Link>
      </CardHeader>
      <CardContent className="p-0">
        {transactions.length === 0 ? (
          <p className="px-6 py-8 text-sm text-center" style={{ color: "var(--muted-foreground)" }}>
            Nenhuma transação neste período
          </p>
        ) : (
          <ul>
            {transactions.map((t, i) => (
              <li
                key={t.id}
                className="flex items-center justify-between px-6 py-3"
                style={{
                  borderTop: i > 0 ? "1px solid var(--border)" : undefined,
                }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-xl flex-shrink-0">{t.category?.icon ?? "📦"}</span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate" style={{ color: "var(--foreground)" }}>
                      {t.description || t.category?.name || "Transação"}
                    </p>
                    <p className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                      {formatDate(t.date)} · {t.category?.name}
                    </p>
                  </div>
                </div>
                <span
                  className="text-sm font-semibold ml-4 flex-shrink-0"
                  style={{ color: t.type === "income" ? "var(--income)" : "var(--expense)" }}
                >
                  {t.type === "income" ? "+" : "-"}{formatCurrency(t.amount)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
