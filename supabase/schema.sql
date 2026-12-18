-- WishME — Supabase PostgreSQL Schema
-- Run this in your Supabase SQL Editor

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. TREES TABLE
CREATE TABLE IF NOT EXISTS public.trees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  owner_name TEXT NOT NULL CHECK (char_length(trim(owner_name)) BETWEEN 1 AND 60),
  slug TEXT NOT NULL UNIQUE CHECK (
    slug ~ '^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$'
  ),
  event_year INTEGER NOT NULL DEFAULT 2026,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_trees_slug ON public.trees(slug);
CREATE INDEX IF NOT EXISTS idx_trees_owner_id ON public.trees(owner_id);

-- 2. GIFTS TABLE
CREATE TABLE IF NOT EXISTS public.gifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tree_id UUID NOT NULL REFERENCES public.trees(id) ON DELETE CASCADE,
  sender_name TEXT CHECK (sender_name IS NULL OR char_length(sender_name) <= 60),
  is_anonymous BOOLEAN NOT NULL DEFAULT TRUE,
  message TEXT NOT NULL CHECK (char_length(trim(message)) BETWEEN 1 AND 500),
  box_size TEXT NOT NULL CHECK (box_size IN ('small', 'medium', 'large')),
  box_color TEXT NOT NULL CHECK (box_color IN ('red', 'green', 'gold', 'silver', 'purple', 'blue', 'pink')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gifts_tree_id ON public.gifts(tree_id);
CREATE INDEX IF NOT EXISTS idx_gifts_created_at ON public.gifts(created_at DESC);

-- 3. AUTO-UPDATE updated_at TRIGGER
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_trees_updated_at ON public.trees;
CREATE TRIGGER set_trees_updated_at
  BEFORE UPDATE ON public.trees
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- 4. ROW LEVEL SECURITY (RLS)
ALTER TABLE public.trees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gifts ENABLE ROW LEVEL SECURITY;

-- Trees: Anyone can view public tree info
CREATE POLICY "Public trees are viewable by everyone"
  ON public.trees FOR SELECT
  USING (true);

-- Trees: Anyone can create a tree without an account
CREATE POLICY "Anyone can create trees"
  ON public.trees FOR INSERT
  WITH CHECK (true);

-- Trees: Owners can update their own trees
CREATE POLICY "Owners can update their own trees"
  ON public.trees FOR UPDATE
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

-- Gifts: Anyone can send (insert) a gift to an existing tree
CREATE POLICY "Anyone can send a gift"
  ON public.gifts FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.trees WHERE id = tree_id)
  );

-- Gifts: CRITICAL SECURITY POLICY
-- Never allow direct browser SELECT on gifts before December 25, 2026 00:00:00 WAT (Africa/Lagos = UTC+1, so 2026-12-24 23:00:00Z).
-- Before unlock, only server-side routes using service_role or a safe view/RPC should return non-sensitive metadata (id, box_size, box_color, created_at).
CREATE POLICY "Gifts are locked until Christmas Day 2026 WAT"
  ON public.gifts FOR SELECT
  USING (
    NOW() >= TIMESTAMPTZ '2026-12-25 00:00:00+01'
  );
