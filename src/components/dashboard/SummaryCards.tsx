import { TrendingUp, TrendingDown, Wallet } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { formatCurrency } from "@/lib/utils"

interface SummaryCardsProps {
  income: number
  expense: number
  balance: number
}

export function SummaryCards({ income, expense, balance }: SummaryCardsProps) {
  const cards = [
    {
      label: "Receitas",
      value: income,
      icon: TrendingUp,
      color: "var(--income)",
      bg: "rgba(52, 211, 153, 0.08)",
    },
    {
      label: "Despesas",
      value: expense,
      icon: TrendingDown,
      color: "var(--expense)",
      bg: "rgba(248, 113, 113, 0.08)",
    },
    {
      label: "Saldo",
      value: balance,
      icon: Wallet,
      color: balance >= 0 ? "var(--primary)" : "var(--expense)",
      bg: balance >= 0 ? "rgba(56, 189, 248, 0.08)" : "rgba(248, 113, 113, 0.08)",
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {cards.map(({ label, value, icon: Icon, color, bg }) => (
        <Card
          key={label}
          style={{ background: "var(--card)", border: "1px solid var(--border)" }}
        >
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium" style={{ color: "var(--muted-foreground)" }}>
                {label}
              </span>
              <div
                className="flex items-center justify-center w-9 h-9 rounded-full"
                style={{ background: bg }}
              >
                <Icon className="h-4 w-4" style={{ color }} />
              </div>
            </div>
            <p className="text-2xl font-bold" style={{ color }}>
              {formatCurrency(value)}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
