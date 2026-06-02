"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Pencil, Trash2, Plus } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { TransactionModal } from "./TransactionModal"
import { formatCurrency, formatDate } from "@/lib/utils"
import type { Category, Transaction } from "@/types"
import { Badge } from "@/components/ui/badge"

interface TransactionListProps {
  transactions: Transaction[]
  categories: Category[]
}

export function TransactionList({ transactions, categories }: TransactionListProps) {
  const router = useRouter()
  const supabase = createClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [editTx, setEditTx] = useState<Transaction | null>(null)
  const [deleteTx, setDeleteTx] = useState<Transaction | null>(null)

  function openNew() {
    setEditTx(null)
    setModalOpen(true)
  }

  function openEdit(tx: Transaction) {
    setEditTx(tx)
    setModalOpen(true)
  }

  async function confirmDelete() {
    if (!deleteTx) return
    await supabase.from("transactions").delete().eq("id", deleteTx.id)
    setDeleteTx(null)
    router.refresh()
  }

  return (
    <>
      <div className="flex justify-end mb-4 hidden md:flex">
        <Button
          onClick={openNew}
          style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}
        >
          <Plus className="h-4 w-4 mr-1" /> Nova transação
        </Button>
      </div>

      {/* Table */}
      <div className="rounded-xl overflow-hidden border" style={{ borderColor: "var(--border)", background: "var(--card)" }}>
        {transactions.length === 0 ? (
          <p className="py-12 text-center text-sm" style={{ color: "var(--muted-foreground)" }}>
            Nenhuma transação encontrada
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border)" }}>
                  {["Data", "Descrição", "Categoria", "Tipo", "Valor", ""].map((h) => (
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
                {transactions.map((t, i) => (
                  <tr
                    key={t.id}
                    style={{ borderTop: i > 0 ? "1px solid var(--border)" : undefined }}
                    className="hover:opacity-80 transition-opacity"
                  >
                    <td className="px-4 py-3 whitespace-nowrap" style={{ color: "var(--muted-foreground)" }}>
                      {formatDate(t.date)}
                    </td>
                    <td className="px-4 py-3 max-w-48 truncate" style={{ color: "var(--foreground)" }}>
                      {t.description || "—"}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap" style={{ color: "var(--foreground)" }}>
                      {t.category ? `${t.category.icon} ${t.category.name}` : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        style={{
                          background: t.type === "income" ? "rgba(52,211,153,0.15)" : "rgba(248,113,113,0.15)",
                          color: t.type === "income" ? "var(--income)" : "var(--expense)",
                          border: "none",
                        }}
                      >
                        {t.type === "income" ? "Receita" : "Despesa"}
                      </Badge>
                    </td>
                    <td
                      className="px-4 py-3 font-semibold whitespace-nowrap"
                      style={{ color: t.type === "income" ? "var(--income)" : "var(--expense)" }}
                    >
                      {t.type === "income" ? "+" : "-"}{formatCurrency(t.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => openEdit(t)}
                          style={{ color: "var(--muted-foreground)" }}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => setDeleteTx(t)}
                          style={{ color: "var(--destructive)" }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Mobile FAB */}
      <button
        onClick={openNew}
        className="fixed bottom-20 right-4 md:hidden w-14 h-14 rounded-full flex items-center justify-center shadow-lg z-40"
        style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}
        aria-label="Nova transação"
      >
        <Plus className="h-6 w-6" />
      </button>

      <TransactionModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditTx(null) }}
        categories={categories}
        transaction={editTx}
      />

      <AlertDialog open={!!deleteTx} onOpenChange={() => setDeleteTx(null)}>
        <AlertDialogContent style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
          <AlertDialogHeader>
            <AlertDialogTitle style={{ color: "var(--foreground)" }}>Excluir transação?</AlertDialogTitle>
            <AlertDialogDescription style={{ color: "var(--muted-foreground)" }}>
              Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel style={{ background: "var(--secondary)", color: "var(--foreground)", border: "none" }}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              style={{ background: "var(--destructive)", color: "#fff" }}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
