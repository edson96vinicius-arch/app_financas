export type TransactionType = "income" | "expense"
export type CategoryType = "income" | "expense" | "both"

export interface Profile {
  id: string
  full_name: string | null
  created_at: string
}

export interface Category {
  id: string
  user_id: string | null
  name: string
  icon: string
  color: string
  type: CategoryType
  is_default: boolean
  created_at: string
}

export interface Transaction {
  id: string
  user_id: string
  category_id: string
  amount: number
  type: TransactionType
  description: string | null
  date: string
  created_at: string
  category?: Category
}

export interface MonthlySummary {
  month: number
  year: number
  income: number
  expense: number
  balance: number
}
