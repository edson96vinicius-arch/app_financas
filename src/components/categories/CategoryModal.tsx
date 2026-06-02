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
import type { Category, CategoryType } from "@/types"

const PRESET_COLORS = [
  "#38bdf8", "#34d399", "#f87171", "#a855f7",
  "#f97316", "#facc15", "#ec4899", "#14b8a6",
]

interface CategoryModalProps {
  open: boolean
  onClose: () => void
  category?: Category | null
}

export function CategoryModal({ open, onClose, category }: CategoryModalProps) {
  const router = useRouter()
  const supabase = createClient()

  const [name, setName] = useState("")
  const [icon, setIcon] = useState("📦")
  const [color, setColor] = useState("#38bdf8")
  const [type, setType] = useState<CategoryType>("both")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (category) {
      setName(category.name)
      setIcon(category.icon)
      setColor(category.color)
      setType(category.type)
    } else {
      setName("")
      setIcon("📦")
      setColor("#38bdf8")
      setType("both")
    }
  }, [category, open])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const payload = { name, icon, color, type, user_id: user.id, is_default: false }

    const { error } = category
      ? await supabase.from("categories").update(payload).eq("id", category.id)
      : await supabase.from("categories").insert(payload)

    if (error) {
      setError("Erro ao salvar categoria.")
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
            {category ? "Editar categoria" : "Nova categoria"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="flex gap-3">
            <div className="space-y-2">
              <Label style={{ color: "var(--foreground)" }}>Ícone</Label>
              <Input
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                className="w-20 text-center text-xl"
                maxLength={2}
                style={inputStyle}
              />
            </div>
            <div className="flex-1 space-y-2">
              <Label style={{ color: "var(--foreground)" }}>Nome</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Viagens"
                required
                style={inputStyle}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label style={{ color: "var(--foreground)" }}>Tipo</Label>
            <Select value={type} onValueChange={(v) => setType(v as CategoryType)}>
              <SelectTrigger style={inputStyle}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent style={{ background: "var(--card)", borderColor: "var(--border)" }}>
                <SelectItem value="expense" style={{ color: "var(--foreground)" }}>Despesa</SelectItem>
                <SelectItem value="income" style={{ color: "var(--foreground)" }}>Receita</SelectItem>
                <SelectItem value="both" style={{ color: "var(--foreground)" }}>Ambos</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label style={{ color: "var(--foreground)" }}>Cor</Label>
            <div className="flex gap-2 flex-wrap">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className="w-8 h-8 rounded-full transition-transform hover:scale-110"
                  style={{
                    background: c,
                    outline: color === c ? `3px solid white` : "none",
                    outlineOffset: "2px",
                  }}
                />
              ))}
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-8 h-8 rounded-full cursor-pointer border-0 p-0"
                title="Cor personalizada"
              />
            </div>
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
