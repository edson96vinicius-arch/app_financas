import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Sidebar } from "@/components/layout/Sidebar"
import { BottomNav } from "@/components/layout/BottomNav"

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect("/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .single()

  return (
    <div className="flex min-h-screen" style={{ background: "var(--background)" }}>
      <Sidebar userName={profile?.full_name ?? user.email} />

      <main className="flex-1 flex flex-col min-h-screen pb-20 md:pb-0">
        {children}
      </main>

      <BottomNav />
    </div>
  )
}
