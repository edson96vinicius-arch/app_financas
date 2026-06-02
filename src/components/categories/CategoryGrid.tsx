"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Plus, Pencil, Trash2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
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
import { CategoryModal } from "./CategoryModal"
import type { Category } from "@/types"

interface CategoryGridProps {
  defaultCategories: Category[]
  userCategories: Category[]
}

const TYPE_LABEL: Record<string, string> = {
  income: "Receita",
  expense: "Despesa",
  both: "Ambos",
}

export function CategoryGrid({ defaultCategories, userCategories }: CategoryGridProps) {
  const router = useRouter()
  const supabase = createClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [editCat, setEditCat] = useState<Category | null>(null)
  const [deleteCat, setDeleteCat] = useState<Category | null>(null)
  const [deleteError, setDeleteError] = useState("")

  function openNew() {
    setEditCat(null)
    setModalOpen(true)
  }

  async function confirmDelete() {
    if (!deleteCat) return
    setDeleteError("")

    // Check if category has transactions
    const { count } = await supabase
      .from("transactions")
      .select("id", { count: "exact", head: true })
      .eq("category_id", deleteCat.id)

    if (count && count > 0) {
      setDeleteError(`Esta categoria possui ${count} transação(ões) vinculadas e não pode ser excluída.`)
      return
    }

    await supabase.from("categories").delete().eq("id", deleteCat.id)
    setDeleteCat(null)
    router.refresh()
  }

  return (
    <>
      {/* Default categories */}
      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wide mb-3" style={{ color: "var(--muted-foreground)" }}>
          Categorias padrão
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {defaultCategories.map((cat) => (
            <div
              key={cat.id}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border"
              style={{ background: "var(--card)", borderColor: "var(--border)" }}
            >
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
                style={{ background: cat.color + "22" }}
              >
                {cat.icon}
              </div>
              <p className="text-sm font-medium text-center" style={{ color: "var(--foreground)" }}>
                {cat.name}
              </p>
              <Badge
                style={{
                  background: "var(--secondary)",
                  color: "var(--muted-foreground)",
                  border: "none",
                  fontSize: "10px",
                }}
              >
                Padrão
              </Badge>
            </div>
          ))}
        </div>
      </section>

      {/* User categories */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide" style={{ color: "var(--muted-foreground)" }}>
            Minhas categorias
          </h2>
          <Button
            size="sm"
            onClick={openNew}
            style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}
          >
            <Plus className="h-4 w-4 mr-1" /> Nova
          </Button>
        </div>

        {userCategories.length === 0 ? (
          <p className="text-sm py-8 text-center" style={{ color: "var(--muted-foreground)" }}>
            Você ainda não criou categorias personalizadas
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {userCategories.map((cat) => (
              <div
                key={cat.id}
                className="flex flex-col items-center gap-2 p-4 rounded-xl border relative"
                style={{ background: "var(--card)", borderColor: "var(--border)" }}
              >
                <div className="absolute top-2 right-2 flex gap-1">
                  <button
                    onClick={() => { setEditCat(cat); setModalOpen(true) }}
                    className="p-1 rounded opacity-60 hover:opacity-100"
                    style={{ color: "var(--muted-foreground)" }}
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                  <button
                    onClick={() => setDeleteCat(cat)}
                    className="p-1 rounded opacity-60 hover:opacity-100"
                    style={{ color: "var(--destructive)" }}
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
                  style={{ background: cat.color + "22" }}
                >
                  {cat.icon}
                </div>
                <p className="text-sm font-medium text-center" style={{ color: "var(--foreground)" }}>
                  {cat.name}
                </p>
                <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                  {TYPE_LABEL[cat.type]}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <CategoryModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditCat(null) }}
        category={editCat}
      />

      <AlertDialog open={!!deleteCat} onOpenChange={() => { setDeleteCat(null); setDeleteError("") }}>
        <AlertDialogContent style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
          <AlertDialogHeader>
            <AlertDialogTitle style={{ color: "var(--foreground)" }}>Excluir categoria?</AlertDialogTitle>
            <AlertDialogDescription style={{ color: "var(--muted-foreground)" }}>
              {deleteError || "Esta ação não pode ser desfeita."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel style={{ background: "var(--secondary)", color: "var(--foreground)", border: "none" }}>
              Cancelar
            </AlertDialogCancel>
            {!deleteError && (
              <AlertDialogAction
                onClick={confirmDelete}
                style={{ background: "var(--destructive)", color: "#fff" }}
              >
                Excluir
              </AlertDialogAction>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
