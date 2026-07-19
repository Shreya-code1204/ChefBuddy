-- Schema Script for Supabase PostgreSQL database
-- Includes: users, kitchen_profiles, saved_recipes, and recipe_history tables

-- Enable UUID extension if not already present
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. USERS TABLE
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. KITCHEN PROFILES TABLE (1-to-1 relation with users)
CREATE TABLE IF NOT EXISTS public.kitchen_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    dietary_preferences TEXT[] DEFAULT '{}'::text[] NOT NULL,
    appliances TEXT[] DEFAULT '{}'::text[] NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. SAVED RECIPES TABLE (Many-to-1 relation with users)
CREATE TABLE IF NOT EXISTS public.saved_recipes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    recipe_id TEXT NOT NULL,
    recipe_name TEXT NOT NULL,
    recipe_data JSONB DEFAULT '{}'::jsonb NOT NULL,
    saved_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(user_id, recipe_id)
);

-- 4. RECIPE HISTORY TABLE (Many-to-1 relation with users)
CREATE TABLE IF NOT EXISTS public.recipe_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    recipe_id TEXT NOT NULL,
    recipe_name TEXT NOT NULL,
    completed BOOLEAN DEFAULT false NOT NULL,
    emergency_triggered BOOLEAN DEFAULT false NOT NULL,
    cooked_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Add update trigger function for updating timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for kitchen_profiles
CREATE OR REPLACE TRIGGER update_kitchen_profiles_updated_at
    BEFORE UPDATE ON public.kitchen_profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
