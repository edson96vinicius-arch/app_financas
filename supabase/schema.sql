-- FinançasApp Database Schema
-- Run this in your Supabase SQL Editor

-- Profiles table (extends auth.users)
create table if not exists public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  full_name text,
  created_at timestamptz default now() not null
);

-- Category type enum
create type if not exists public.category_type as enum ('income', 'expense', 'both');

-- Transaction type enum
create type if not exists public.transaction_type as enum ('income', 'expense');

-- Categories table
create table if not exists public.categories (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  name text not null,
  icon text not null default '📦',
  color text not null default '#94a3b8',
  type category_type not null default 'both',
  is_default boolean not null default false,
  created_at timestamptz default now() not null
);

-- Transactions table
create table if not exists public.transactions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  category_id uuid references public.categories(id) on delete set null,
  amount numeric(12,2) not null check (amount > 0),
  type transaction_type not null,
  description text,
  date date not null,
  created_at timestamptz default now() not null
);

-- Indexes for performance
create index if not exists transactions_user_id_idx on public.transactions(user_id);
create index if not exists transactions_date_idx on public.transactions(date);
create index if not exists transactions_user_date_idx on public.transactions(user_id, date);
create index if not exists categories_user_id_idx on public.categories(user_id);

-- Auto-create profile on new user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.transactions enable row level security;

-- Profiles policies
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Categories policies
create policy "Users can view global and own categories"
  on public.categories for select
  using (user_id is null or user_id = auth.uid());

create policy "Users can insert own categories"
  on public.categories for insert
  with check (user_id = auth.uid());

create policy "Users can update own categories"
  on public.categories for update
  using (user_id = auth.uid());

create policy "Users can delete own categories"
  on public.categories for delete
  using (user_id = auth.uid());

-- Transactions policies
create policy "Users can view own transactions"
  on public.transactions for select
  using (user_id = auth.uid());

create policy "Users can insert own transactions"
  on public.transactions for insert
  with check (user_id = auth.uid());

create policy "Users can update own transactions"
  on public.transactions for update
  using (user_id = auth.uid());

create policy "Users can delete own transactions"
  on public.transactions for delete
  using (user_id = auth.uid());

-- Seed: Default categories (global, user_id = null)
insert into public.categories (name, icon, color, type, is_default, user_id) values
  ('Alimentação',  '🍔', '#f97316', 'expense', true, null),
  ('Transporte',   '🚗', '#3b82f6', 'expense', true, null),
  ('Saúde',        '💊', '#ec4899', 'expense', true, null),
  ('Lazer',        '🎮', '#a855f7', 'expense', true, null),
  ('Moradia',      '🏠', '#14b8a6', 'expense', true, null),
  ('Educação',     '📚', '#6366f1', 'expense', true, null),
  ('Roupas',       '👕', '#f43f5e', 'expense', true, null),
  ('Salário',      '💼', '#34d399', 'income',  true, null),
  ('Freelance',    '💻', '#38bdf8', 'income',  true, null),
  ('Outros',       '📦', '#94a3b8', 'both',    true, null)
on conflict do nothing;
