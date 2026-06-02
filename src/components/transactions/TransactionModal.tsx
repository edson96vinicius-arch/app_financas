"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { Category, Transaction, TransactionType } from "@/types"

interface TransactionModalProps {
  open: boolean
  onClose: () => void
  categories: Category[]
  transaction?: Transaction | null
}

export function TransactionModal({ open, onClose, categories, transaction }: TransactionModalProps) {
  const router = useRouter()
  const supabase = createClient()

  const [type, setType] = useState<TransactionType>("expense")
  const [amount, setAmount] = useState("")
  const [description, setDescription] = useState("")
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])
  const [categoryId, setCategoryId] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (transaction) {
      setType(transaction.type)
      setAmount(String(transaction.amount))
      setDescription(transaction.description ?? "")
      setDate(transaction.date)
      setCategoryId(transaction.category_id)
    } else {
      setType("expense")
      setAmount("")
      setDescription("")
      setDate(new Date().toISOString().split("T")[0])
      setCategoryId("")
    }
  }, [transaction, open])

  const filteredCategories = categories.filter(
    (c) => c.type === type || c.type === "both"
  )

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const payload = {
      user_id: user.id,
      type,
      amount: parseFloat(amount),
      description: description || null,
      date,
      category_id: categoryId || null,
    }

    const { error } = transaction
      ? await supabase.from("transactions").update(payload).eq("id", transaction.id)
      : await supabase.from("transactions").insert(payload)

    if (error) {
      setError("Erro ao salvar transação.")
      setLoading(false)
      return
    }

    router.refresh()
    onClose()
    setLoading(false)
  }

  const inputStyle = {
    background: "var(--input)",
    borderColor: "var(--border)",
    color: "var(--foreground)",
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent style={{ background: "var(--card)", border: "1px solid var(--border)", color: "var(--foreground)" }}>
        <DialogHeader>
          <DialogTitle style={{ color: "var(--foreground)" }}>
            {transaction ? "Editar transação" : "Nova transação"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {/* Type toggle */}
          <div className="flex rounded-lg overflow-hidden border" style={{ borderColor: "var(--border)" }}>
            {(["expense", "income"] as TransactionType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => { setType(t); setCategoryId("") }}
                className="flex-1 py-2 text-sm font-medium transition-colors"
                style={{
                  background: type === t
                    ? t === "income" ? "rgba(52,211,153,0.2)" : "rgba(248,113,113,0.2)"
                    : "transparent",
                  color: type === t
                    ? t === "income" ? "var(--income)" : "var(--expense)"
                    : "var(--muted-foreground)",
                }}
              >
                {t === "income" ? "Receita" : "Despesa"}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <Label style={{ color: "var(--foreground)" }}>Valor (R$)</Label>
            <Input
              type="number"
              placeholder="0,00"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              style={inputStyle}
            />
          </div>

          <div className="space-y-2">
            <Label style={{ color: "var(--foreground)" }}>Categoria</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger style={{ ...inputStyle }}>
                <SelectValue placeholder="Selecione..." />
              </SelectTrigger>
              <SelectContent style={{ background: "var(--card)", borderColor: "var(--border)" }}>
                {filteredCategories.map((c) => (
                  <SelectItem
                    key={c.id}
                    value={c.id}
                    style={{ color: "var(--foreground)" }}
                  >
                    {c.icon} {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label style={{ color: "var(--foreground)" }}>Descrição (opcional)</Label>
            <Input
              type="text"
              placeholder="Ex: Almoço, Uber..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div className="space-y-2">
            <Label style={{ color: "var(--foreground)" }}>Data</Label>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              style={inputStyle}
            />
          </div>

          {error && <p className="text-sm" style={{ color: "var(--destructive)" }}>{error}</p>}

          <div className="flex gap-2 pt-2">
            <Button type="button" variant="ghost" className="flex-1" onClick={onClose}
              style={{ color: "var(--muted-foreground)" }}>
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1"
              disabled={loading}
              style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}
            >
              {loading ? "Salvando..." : "Salvar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
