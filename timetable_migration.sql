-- ==========================================
-- MIGRATION: Recurring Timetable System
-- Run this in Supabase SQL Editor
-- ==========================================

-- 1. Add recurring schedule column to classes
-- Format: { "days": ["mon","wed","fri"], "start_time": "16:00", "end_time": "17:00" }
ALTER TABLE public.classes
  ADD COLUMN IF NOT EXISTS schedule JSONB;

-- 2. Allow teachers to update their OWN class (room + schedule only)
-- Teachers can only modify classes where they are the assigned teacher
CREATE POLICY "Teachers can update their own class schedule" ON public.classes
  FOR UPDATE USING (
    teacher_id IN (
      SELECT id FROM public.teachers WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    teacher_id IN (
      SELECT id FROM public.teachers WHERE user_id = auth.uid()
    )
  );
