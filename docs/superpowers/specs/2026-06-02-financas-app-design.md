# FinançasPessoais App — Design Spec
**Data:** 2026-06-02
**Status:** Aprovado

---

## 1. Visão Geral

Web app de gestão financeira pessoal que permite registrar receitas e despesas, categorizá-las e visualizar um dashboard com resumo mensal. Interface dark mode, responsiva (mobile-first), com autenticação via Supabase Auth e dados persistidos no Supabase PostgreSQL.

**Deploy:** Vercel

---

## 2. Stack Técnica

| Camada | Tecnologia |
|---|---|
| Framework | Next.js 14+ (App Router) |
| Linguagem | TypeScript |
| Estilo | Tailwind CSS (dark mode por classe) |
| Componentes | shadcn/ui |
| Gráficos | Recharts |
| Backend/Auth | Supabase (Auth + PostgreSQL + RLS) |
| Deploy | Vercel |

---

## 3. Design Visual

- **Tema:** Dark mode nativo (padrão)
- **Background:** `#0f172a` (slate-900)
- **Surface/Cards:** `#1e293b` (slate-800)
- **Borda:** `#334155` (slate-700)
- **Primário (ações):** `#38bdf8` (sky-400)
- **Receitas:** `#34d399` (emerald-400)
- **Despesas:** `#f87171` (red-400)
- **Texto principal:** `#f8fafc` (slate-50)
- **Texto secundário:** `#94a3b8` (slate-400)
- **Fonte:** Inter (sans-serif)
- **Inspiração:** Mobills / Organizze — cards de resumo, gráficos simples, UX limpa

---

## 4. Navegação

- **Mobile (< 768px):** Bottom navigation bar com 4 ícones fixos
- **Desktop (≥ 768px):** Sidebar fixa à esquerda com os mesmos 4 itens + nome/avatar do usuário no rodapé

**Itens de navegação:**
1. Dashboard (ícone: casa)
2. Transações (ícone: lista)
3. Categorias (ícone: tag)
4. Relatórios (ícone: gráfico de barras)

---

## 5. Modelo de Dados

### `profiles`
Extensão do `auth.users` do Supabase.

| Campo | Tipo | Notas |
|---|---|---|
| id | uuid | PK, FK → auth.users |
| full_name | text | |
| created_at | timestamptz | |

### `categories`

| Campo | Tipo | Notas |
|---|---|---|
| id | uuid | PK |
| user_id | uuid | FK → profiles; null = categoria global do sistema |
| name | text | |
| icon | text | Emoji (ex: "🍔") |
| color | text | Hex (ex: "#38bdf8") |
| type | enum | `income` \| `expense` \| `both` |
| is_default | bool | true = categoria do sistema |
| created_at | timestamptz | |

### `transactions`

| Campo | Tipo | Notas |
|---|---|---|
| id | uuid | PK |
| user_id | uuid | FK → profiles |
| category_id | uuid | FK → categories |
| amount | numeric(12,2) | Sempre positivo; `type` define se é receita ou despesa |
| type | enum | `income` \| `expense` |
| description | text | Opcional |
| date | date | Data da transação (não de inserção) |
| created_at | timestamptz | |

### Categorias padrão (seed)
`user_id = null`, `is_default = true`:

| Nome | Ícone | Tipo |
|---|---|---|
| Alimentação | 🍔 | expense |
| Transporte | 🚗 | expense |
| Saúde | 💊 | expense |
| Lazer | 🎮 | expense |
| Moradia | 🏠 | expense |
| Educação | 📚 | expense |
| Roupas | 👕 | expense |
| Salário | 💼 | income |
| Freelance | 💻 | income |
| Outros | 📦 | both |

### Row Level Security (RLS)
- `transactions`: usuário lê/escreve apenas as suas (`user_id = auth.uid()`)
- `categories`: usuário lê todas com `user_id = null` (globais) + as suas; escreve/apaga apenas as suas
- `profiles`: usuário lê/escreve apenas o seu

---

## 6. Páginas & Funcionalidades

### 6.1 Auth
**Rotas:** `/login`, `/register`
- Formulário email + senha
- Supabase Auth com SSR (cookies via `@supabase/ssr`)
- Middleware Next.js protege todas as rotas em `(app)/*`, redireciona para `/login` se não autenticado
- Após login/registro: redirect para `/dashboard`

### 6.2 Dashboard
**Rota:** `/dashboard`

- Seletor mês/ano no header (padrão: mês atual)
- **3 cards de resumo:** Receitas (verde), Despesas (vermelho), Saldo (azul se positivo, vermelho se negativo)
- **Gráfico de pizza** (Recharts): distribuição das despesas por categoria no mês selecionado; categorias com 0 ficam ocultas
- **Lista de últimas 5 transações** com link "Ver todas" → `/transactions`

### 6.3 Transações
**Rota:** `/transactions`

- Tabela com paginação (20 registros por página)
- Colunas: data, descrição, categoria (ícone + nome), valor (colorido por tipo)
- **Filtros:** mês/ano, tipo (todos / receita / despesa), categoria
- Botão `+` flutuante no mobile, botão "Nova transação" no header no desktop
- **Modal de criação/edição** com campos: valor, tipo (receita/despesa), categoria (select), descrição (opcional), data
- **Exclusão:** confirmação via dialog antes de deletar

### 6.4 Categorias
**Rota:** `/categories`

- **Seção "Padrão":** grid de cards somente leitura com badge "Padrão"
- **Seção "Minhas categorias":** cards editáveis + botão "Nova categoria"
- **Modal de criação/edição:** nome, ícone (emoji picker simples ou input de texto), cor (color picker), tipo (receita/despesa/ambos)
- Não é possível excluir categoria que tenha transações vinculadas — exibe mensagem explicativa

### 6.5 Relatórios
**Rota:** `/reports`

- **Gráfico de barras agrupadas** (Recharts): últimos 6 meses, barras de Receitas vs Despesas lado a lado
- **Tabela resumo** abaixo: mês, receitas, despesas, saldo, variação % em relação ao mês anterior

---

## 7. Estrutura de Pastas

```
app/
  (auth)/
    login/page.tsx
    register/page.tsx
  (app)/
    layout.tsx            ← layout com sidebar/bottom bar
    dashboard/page.tsx
    transactions/page.tsx
    categories/page.tsx
    reports/page.tsx
  layout.tsx              ← root layout (html, body, providers)
  middleware.ts           ← proteção de rotas
components/
  ui/                     ← shadcn/ui gerados
  layout/
    Sidebar.tsx
    BottomNav.tsx
  dashboard/
    SummaryCards.tsx
    CategoryPieChart.tsx
    RecentTransactions.tsx
  transactions/
    TransactionTable.tsx
    TransactionFilters.tsx
    TransactionModal.tsx
  categories/
    CategoryGrid.tsx
    CategoryModal.tsx
  reports/
    MonthlyBarChart.tsx
    MonthlySummaryTable.tsx
lib/
  supabase/
    client.ts             ← browser client
    server.ts             ← server client (cookies)
  utils/
    formatCurrency.ts
    formatDate.ts
types/
  index.ts                ← interfaces TypeScript (Transaction, Category, Profile)
```

---

## 8. Milestones de Implementação

| # | Milestone | Entregável |
|---|---|---|
| 1 | Setup do projeto | Next.js + TypeScript + Tailwind + shadcn/ui + Supabase configurados |
| 2 | Auth | Login, register, middleware de proteção |
| 3 | Banco de dados | Schema SQL, RLS, seed de categorias padrão |
| 4 | Layout & navegação | Sidebar (desktop) + Bottom bar (mobile) |
| 5 | Dashboard | Cards de resumo + gráfico de pizza + transações recentes |
| 6 | Transações | Listagem, filtros, modal criar/editar/excluir |
| 7 | Categorias | Grid padrão + CRUD de categorias personalizadas |
| 8 | Relatórios | Gráfico mensal + tabela resumo |
| 9 | Polish & deploy | Refinamentos visuais, testes básicos, deploy Vercel |

---

## 9. Fora de Escopo (v1)

- Importação de extratos bancários (CSV/OFX)
- Metas financeiras
- Recorrência automática de transações
- Multi-moeda
- Modo claro (light mode)
- Notificações / alertas
