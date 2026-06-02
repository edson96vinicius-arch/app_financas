"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp } from "lucide-react"

export default function RegisterPage() {
  const router = useRouter()
  const supabase = createClient()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    router.push("/dashboard")
    router.refresh()
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "var(--background)" }}>
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-8 w-8" style={{ color: "var(--primary)" }} />
            <span className="text-2xl font-bold" style={{ color: "var(--foreground)" }}>FinançasApp</span>
          </div>
          <p className="text-sm" style={{ color: "var(--muted-foreground)" }}>Controle suas finanças com facilidade</p>
        </div>

        <Card style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
          <CardHeader>
            <CardTitle style={{ color: "var(--foreground)" }}>Criar conta</CardTitle>
            <CardDescription style={{ color: "var(--muted-foreground)" }}>Preencha os dados para começar</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" style={{ color: "var(--foreground)" }}>Nome</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Seu nome"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  style={{ background: "var(--input)", borderColor: "var(--border)", color: "var(--foreground)" }}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" style={{ color: "var(--foreground)" }}>Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={{ background: "var(--input)", borderColor: "var(--border)", color: "var(--foreground)" }}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" style={{ color: "var(--foreground)" }}>Senha</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Mínimo 6 caracteres"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  style={{ background: "var(--input)", borderColor: "var(--border)", color: "var(--foreground)" }}
                />
              </div>
              {error && <p className="text-sm" style={{ color: "var(--destructive)" }}>{error}</p>}
              <Button
                type="submit"
                className="w-full"
                disabled={loading}
                style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}
              >
                {loading ? "Criando conta..." : "Criar conta"}
              </Button>
            </form>
            <p className="text-center text-sm mt-4" style={{ color: "var(--muted-foreground)" }}>
              Já tem conta?{" "}
              <Link href="/login" className="underline" style={{ color: "var(--primary)" }}>
                Entrar
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
