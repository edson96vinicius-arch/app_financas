"use client"

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCurrency } from "@/lib/utils"
import type { Category } from "@/types"

interface CategoryData {
  category: Category
  total: number
}

interface CategoryPieChartProps {
  data: CategoryData[]
}

export function CategoryPieChart({ data }: CategoryPieChartProps) {
  const chartData = data
    .filter((d) => d.total > 0)
    .map((d) => ({
      name: `${d.category.icon} ${d.category.name}`,
      value: d.total,
      color: d.category.color,
    }))

  if (chartData.length === 0) {
    return (
      <Card style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
        <CardHeader>
          <CardTitle className="text-base" style={{ color: "var(--foreground)" }}>
            Despesas por categoria
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-40">
          <p className="text-sm" style={{ color: "var(--muted-foreground)" }}>
            Nenhuma despesa neste período
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
      <CardHeader>
        <CardTitle className="text-base" style={{ color: "var(--foreground)" }}>
          Despesas por categoria
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="45%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={3}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={index} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => formatCurrency(Number(value))}
              contentStyle={{
                background: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: "8px",
                color: "var(--foreground)",
              }}
            />
            <Legend
              wrapperStyle={{ fontSize: "12px", color: "var(--muted-foreground)" }}
              formatter={(value) => <span style={{ color: "var(--muted-foreground)" }}>{value}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
