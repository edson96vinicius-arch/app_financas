# FinançasApp — Guia de Setup

## 1. Criar projeto no Supabase

1. Acesse [supabase.com](https://supabase.com) e crie um novo projeto
2. Vá em **Settings → API** e copie:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## 2. Configurar variáveis de ambiente

Edite o arquivo `.env.local` na raiz do projeto:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
```

## 3. Criar o banco de dados

1. No painel do Supabase, vá em **SQL Editor**
2. Copie e execute todo o conteúdo de `supabase/schema.sql`
3. Isso criará as tabelas, RLS, trigger de perfil e seed de categorias padrão

## 4. Rodar localmente

```bash
npm run dev
```

Acesse http://localhost:3000 — será redirecionado para `/login`.

## 5. Deploy na Vercel

1. Faça push do projeto para um repositório GitHub
2. Importe o repositório na [Vercel](https://vercel.com)
3. Adicione as variáveis de ambiente (`NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
4. Deploy automático!

## Estrutura de pastas

```
src/
  app/
    (auth)/login/      ← Página de login
    (auth)/register/   ← Página de cadastro
    (app)/dashboard/   ← Dashboard principal
    (app)/transactions/ ← Transações
    (app)/categories/  ← Categorias
    (app)/reports/     ← Relatórios
  components/
    layout/            ← Sidebar + BottomNav
    dashboard/         ← Cards, gráfico, recentes
    transactions/      ← Tabela, filtros, modal
    categories/        ← Grid, modal
    reports/           ← Gráfico, tabela resumo
  lib/supabase/        ← Clientes browser/server
  types/               ← Interfaces TypeScript
supabase/
  schema.sql           ← Schema completo do banco
```
