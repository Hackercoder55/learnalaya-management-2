-- ==========================================
-- MIGRATION: Teacher Leave & Substitute System
-- Run this in Supabase SQL Editor
-- ==========================================

CREATE TABLE IF NOT EXISTS public.teacher_leaves (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id UUID NOT NULL REFERENCES public.teachers(id) ON DELETE CASCADE,
  class_id UUID REFERENCES public.classes(id) ON DELETE CASCADE,  -- NULL = leave for ALL classes
  leave_type TEXT NOT NULL DEFAULT 'off',  -- 'off' | 'substitute'
  from_date DATE NOT NULL,
  to_date DATE NOT NULL,
  reason TEXT,
  substitute_teacher_id UUID REFERENCES public.teachers(id) ON DELETE SET NULL,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.teacher_leaves ENABLE ROW LEVEL SECURITY;

-- Management can do everything
CREATE POLICY "Management full access to teacher_leaves" ON public.teacher_leaves
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'management')
  );

-- Teachers can see their own leaves
CREATE POLICY "Teachers can view their own leaves" ON public.teacher_leaves
  FOR SELECT USING (
    teacher_id IN (SELECT id FROM public.teachers WHERE user_id = auth.uid())
  );

-- Teachers can create their own leave requests
CREATE POLICY "Teachers can create their own leaves" ON public.teacher_leaves
  FOR INSERT WITH CHECK (
    teacher_id IN (SELECT id FROM public.teachers WHERE user_id = auth.uid())
  );

-- Teachers can delete their own future leaves
CREATE POLICY "Teachers can delete their own leaves" ON public.teacher_leaves
  FOR DELETE USING (
    teacher_id IN (SELECT id FROM public.teachers WHERE user_id = auth.uid())
  );
