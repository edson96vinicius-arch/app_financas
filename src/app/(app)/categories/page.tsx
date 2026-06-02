import { createClient } from "@/lib/supabase/server"
import { CategoryGrid } from "@/components/categories/CategoryGrid"

export default async function CategoriesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: allCategories } = await supabase
    .from("categories")
    .select("*")
    .or(`user_id.is.null,user_id.eq.${user!.id}`)
    .order("name")

  const defaultCategories = (allCategories ?? []).filter((c) => c.user_id === null)
  const userCategories = (allCategories ?? []).filter((c) => c.user_id === user!.id)

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <h1 className="text-xl font-bold" style={{ color: "var(--foreground)" }}>Categorias</h1>
      <CategoryGrid defaultCategories={defaultCategories} userCategories={userCategories} />
    </div>
  )
}
