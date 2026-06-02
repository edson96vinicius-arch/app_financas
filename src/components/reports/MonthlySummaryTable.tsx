import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCurrency, getMonthName } from "@/lib/utils"
import { TrendingUp, TrendingDown, Minus } from "lucide-react"
import type { MonthlySummary } from "@/types"

interface MonthlySummaryTableProps {
  data: MonthlySummary[]
}

export function MonthlySummaryTable({ data }: MonthlySummaryTableProps) {
  return (
    <Card style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
      <CardHeader>
        <CardTitle className="text-base" style={{ color: "var(--foreground)" }}>
          Resumo mensal
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)" }}>
                {["Mês", "Receitas", "Despesas", "Saldo", "Variação"].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left font-medium"
                    style={{ color: "var(--muted-foreground)" }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...data].reverse().map((row, i) => {
                const prev = [...data].reverse()[i + 1]
                const variation = prev ? ((row.balance - prev.balance) / Math.abs(prev.balance || 1)) * 100 : null

                return (
                  <tr
                    key={`${row.year}-${row.month}`}
                    style={{ borderTop: i > 0 ? "1px solid var(--border)" : undefined }}
                  >
                    <td className="px-4 py-3 capitalize font-medium" style={{ color: "var(--foreground)" }}>
                      {getMonthName(row.month, row.year)}
                    </td>
                    <td className="px-4 py-3 font-medium" style={{ color: "var(--income)" }}>
                      {formatCurrency(row.income)}
                    </td>
                    <td className="px-4 py-3 font-medium" style={{ color: "var(--expense)" }}>
                      {formatCurrency(row.expense)}
                    </td>
                    <td
                      className="px-4 py-3 font-semibold"
                      style={{ color: row.balance >= 0 ? "var(--primary)" : "var(--expense)" }}
                    >
                      {formatCurrency(row.balance)}
                    </td>
                    <td className="px-4 py-3">
                      {variation === null ? (
                        <span style={{ color: "var(--muted-foreground)" }}>—</span>
                      ) : (
                        <span
                          className="flex items-center gap-1 text-xs font-medium"
                          style={{ color: variation >= 0 ? "var(--income)" : "var(--expense)" }}
                        >
                          {variation > 0 ? (
                            <TrendingUp className="h-3.5 w-3.5" />
                          ) : variation < 0 ? (
                            <TrendingDown className="h-3.5 w-3.5" />
                          ) : (
                            <Minus className="h-3.5 w-3.5" />
                          )}
                          {Math.abs(variation).toFixed(1)}%
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}
