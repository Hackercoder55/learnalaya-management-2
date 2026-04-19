-- ==========================================
-- MIGRATION: Student Scores / Exam System
-- Run this in Supabase SQL Editor
-- ==========================================

CREATE TABLE IF NOT EXISTS public.student_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  exam_name TEXT NOT NULL,          -- e.g., 'Midterm', 'Unit Test 1'
  score_obtained DECIMAL(5,2) NOT NULL,
  total_score DECIMAL(5,2) NOT NULL DEFAULT 100,
  exam_date DATE NOT NULL,
  remarks TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.student_scores ENABLE ROW LEVEL SECURITY;

-- Management can do everything
CREATE POLICY "Management full access to student_scores" ON public.student_scores
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'management')
  );

-- Teachers can view scores for students in their classes
CREATE POLICY "Teachers can view scores for their students" ON public.student_scores
  FOR SELECT USING (
    class_id IN (
      SELECT id FROM public.classes WHERE teacher_id IN (
        SELECT id FROM public.teachers WHERE user_id = auth.uid()
      )
    )
  );

-- Teachers can add scores for students in their classes
CREATE POLICY "Teachers can insert scores for their students" ON public.student_scores
  FOR INSERT WITH CHECK (
    class_id IN (
      SELECT id FROM public.classes WHERE teacher_id IN (
        SELECT id FROM public.teachers WHERE user_id = auth.uid()
      )
    )
  );

-- Parents can view scores for their own children
CREATE POLICY "Parents can view scores of their children" ON public.student_scores
  FOR SELECT USING (
    student_id IN (
      SELECT id FROM public.students WHERE parent_user_id = auth.uid()
    )
  );
