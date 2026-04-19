-- ==========================================
-- MIGRATION: Add Rooms / Spaces Management
-- Run this in Supabase SQL Editor
-- ==========================================

-- Create rooms table
CREATE TABLE IF NOT EXISTS public.rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_name TEXT NOT NULL,
  capacity INT,
  floor_or_location TEXT,
  notes TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on rooms
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;

-- Allow management to do everything
CREATE POLICY "Management full access to rooms" ON public.rooms
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'management')
  );

-- Allow teachers and parents to VIEW rooms (read-only)
CREATE POLICY "Teachers and parents can view rooms" ON public.rooms
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('teacher', 'parent'))
  );

-- Add room_id column to classes table
ALTER TABLE public.classes
  ADD COLUMN IF NOT EXISTS room_id UUID REFERENCES public.rooms(id) ON DELETE SET NULL;
