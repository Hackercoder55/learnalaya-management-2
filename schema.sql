-- Complete Database Schema\n\n\n\n-- =========================================\n-- Migration: 20260308114308_83506ef4-ad5b-4870-86a3-7941e7355805.sql\n-- =========================================\n\n
-- Create role enum
CREATE TYPE public.app_role AS ENUM ('management', 'teacher', 'parent');

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create user_roles table (separate from profiles per security rules)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  UNIQUE (user_id, role)
);

-- Create students table
CREATE TABLE public.students (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  birth_date DATE,
  grade_level INT,
  parent_name TEXT,
  parent_phone TEXT,
  parent_email TEXT,
  parent_user_id UUID REFERENCES auth.users(id),
  enrollment_date DATE DEFAULT CURRENT_DATE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create teachers table
CREATE TABLE public.teachers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  subjects TEXT[],
  phone TEXT,
  email TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create classes table
CREATE TABLE public.classes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  class_name TEXT NOT NULL,
  grade_level INT,
  subject TEXT,
  teacher_id UUID REFERENCES public.teachers(id),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create enrollments table
CREATE TABLE public.enrollments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  enrolled_on DATE DEFAULT CURRENT_DATE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(student_id, class_id)
);

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;

-- Security definer function for role checking
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Profiles policies
CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Management can view all profiles" ON public.profiles FOR SELECT USING (public.has_role(auth.uid(), 'management'));

-- User roles policies
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own roles" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Management can view all roles" ON public.user_roles FOR SELECT USING (public.has_role(auth.uid(), 'management'));
CREATE POLICY "Management can manage roles" ON public.user_roles FOR ALL USING (public.has_role(auth.uid(), 'management'));

-- Students policies: management full access, teachers read for their classes, parents read own child
CREATE POLICY "Management full access students" ON public.students FOR ALL USING (public.has_role(auth.uid(), 'management'));
CREATE POLICY "Teachers can view students in their classes" ON public.students FOR SELECT USING (
  public.has_role(auth.uid(), 'teacher') AND id IN (
    SELECT e.student_id FROM public.enrollments e
    JOIN public.classes c ON c.id = e.class_id
    JOIN public.teachers t ON t.id = c.teacher_id
    WHERE t.user_id = auth.uid()
  )
);
CREATE POLICY "Parents can view their own children" ON public.students FOR SELECT USING (parent_user_id = auth.uid());

-- Teachers policies
CREATE POLICY "Management full access teachers" ON public.teachers FOR ALL USING (public.has_role(auth.uid(), 'management'));
CREATE POLICY "Teachers can view themselves" ON public.teachers FOR SELECT USING (user_id = auth.uid());

-- Classes policies
CREATE POLICY "Management full access classes" ON public.classes FOR ALL USING (public.has_role(auth.uid(), 'management'));
CREATE POLICY "Teachers can view their classes" ON public.classes FOR SELECT USING (
  teacher_id IN (SELECT id FROM public.teachers WHERE user_id = auth.uid())
);
CREATE POLICY "Parents can view classes of their children" ON public.classes FOR SELECT USING (
  id IN (
    SELECT e.class_id FROM public.enrollments e
    JOIN public.students s ON s.id = e.student_id
    WHERE s.parent_user_id = auth.uid()
  )
);

-- Enrollments policies
CREATE POLICY "Management full access enrollments" ON public.enrollments FOR ALL USING (public.has_role(auth.uid(), 'management'));
CREATE POLICY "Teachers can view enrollments for their classes" ON public.enrollments FOR SELECT USING (
  class_id IN (
    SELECT c.id FROM public.classes c
    JOIN public.teachers t ON t.id = c.teacher_id
    WHERE t.user_id = auth.uid()
  )
);
CREATE POLICY "Parents can view their children enrollments" ON public.enrollments FOR SELECT USING (
  student_id IN (SELECT id FROM public.students WHERE parent_user_id = auth.uid())
);

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON public.students FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_teachers_updated_at BEFORE UPDATE ON public.teachers FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_classes_updated_at BEFORE UPDATE ON public.classes FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    NEW.email
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
\n\n-- =========================================\n-- Migration: 20260308125542_2360484e-c284-4d5f-9a0b-fe028785c5a7.sql\n-- =========================================\n\n
-- Attendance table
CREATE TABLE public.attendance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  class_id uuid NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  attendance_date date NOT NULL DEFAULT CURRENT_DATE,
  status text NOT NULL CHECK (status IN ('present', 'absent', 'late')),
  marked_by uuid REFERENCES auth.users(id),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(student_id, class_id, attendance_date)
);

ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Management full access attendance" ON public.attendance
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'management'));

CREATE POLICY "Teachers can manage attendance for their classes" ON public.attendance
  FOR ALL TO authenticated
  USING (class_id IN (
    SELECT c.id FROM classes c JOIN teachers t ON t.id = c.teacher_id WHERE t.user_id = auth.uid()
  ));

CREATE POLICY "Parents can view their children attendance" ON public.attendance
  FOR SELECT TO authenticated
  USING (student_id IN (
    SELECT id FROM students WHERE parent_user_id = auth.uid()
  ));

-- Homework table
CREATE TABLE public.homework (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  assigned_date date NOT NULL DEFAULT CURRENT_DATE,
  due_date date NOT NULL,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.homework ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Management full access homework" ON public.homework
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'management'));

CREATE POLICY "Teachers can manage homework for their classes" ON public.homework
  FOR ALL TO authenticated
  USING (class_id IN (
    SELECT c.id FROM classes c JOIN teachers t ON t.id = c.teacher_id WHERE t.user_id = auth.uid()
  ));

CREATE POLICY "Parents can view homework for their children classes" ON public.homework
  FOR SELECT TO authenticated
  USING (class_id IN (
    SELECT e.class_id FROM enrollments e JOIN students s ON s.id = e.student_id WHERE s.parent_user_id = auth.uid()
  ));

-- Homework submissions
CREATE TABLE public.submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  homework_id uuid NOT NULL REFERENCES public.homework(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  submitted_date date,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'late')),
  grade text,
  teacher_comment text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(homework_id, student_id)
);

ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Management full access submissions" ON public.submissions
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'management'));

CREATE POLICY "Teachers can manage submissions for their classes" ON public.submissions
  FOR ALL TO authenticated
  USING (homework_id IN (
    SELECT h.id FROM homework h JOIN classes c ON c.id = h.class_id JOIN teachers t ON t.id = c.teacher_id WHERE t.user_id = auth.uid()
  ));

CREATE POLICY "Parents can view their children submissions" ON public.submissions
  FOR SELECT TO authenticated
  USING (student_id IN (
    SELECT id FROM students WHERE parent_user_id = auth.uid()
  ));

-- Exams table
CREATE TABLE public.exams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  exam_date date NOT NULL,
  total_marks decimal(5,2) NOT NULL DEFAULT 100,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Management full access exams" ON public.exams
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'management'));

CREATE POLICY "Teachers can manage exams for their classes" ON public.exams
  FOR ALL TO authenticated
  USING (class_id IN (
    SELECT c.id FROM classes c JOIN teachers t ON t.id = c.teacher_id WHERE t.user_id = auth.uid()
  ));

CREATE POLICY "Parents can view exams for their children classes" ON public.exams
  FOR SELECT TO authenticated
  USING (class_id IN (
    SELECT e.class_id FROM enrollments e JOIN students s ON s.id = e.student_id WHERE s.parent_user_id = auth.uid()
  ));

-- Grades table
CREATE TABLE public.grades (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id uuid NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  marks decimal(5,2) NOT NULL,
  remarks text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(exam_id, student_id)
);

ALTER TABLE public.grades ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Management full access grades" ON public.grades
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'management'));

CREATE POLICY "Teachers can manage grades for their exams" ON public.grades
  FOR ALL TO authenticated
  USING (exam_id IN (
    SELECT ex.id FROM exams ex JOIN classes c ON c.id = ex.class_id JOIN teachers t ON t.id = c.teacher_id WHERE t.user_id = auth.uid()
  ));

CREATE POLICY "Parents can view their children grades" ON public.grades
  FOR SELECT TO authenticated
  USING (student_id IN (
    SELECT id FROM students WHERE parent_user_id = auth.uid()
  ));

-- Fees table
CREATE TABLE public.fees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  amount decimal(10,2) NOT NULL,
  fee_type text NOT NULL DEFAULT 'tuition' CHECK (fee_type IN ('tuition', 'joining', 'exam', 'other')),
  description text,
  due_date date NOT NULL,
  paid_date date,
  status text NOT NULL DEFAULT 'unpaid' CHECK (status IN ('unpaid', 'paid', 'overdue')),
  payment_method text,
  receipt_number text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.fees ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Management full access fees" ON public.fees
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'management'));

CREATE POLICY "Parents can view their children fees" ON public.fees
  FOR SELECT TO authenticated
  USING (student_id IN (
    SELECT id FROM students WHERE parent_user_id = auth.uid()
  ));

-- Enable realtime for attendance
ALTER PUBLICATION supabase_realtime ADD TABLE public.attendance;

-- Add updated_at triggers
CREATE TRIGGER update_homework_updated_at BEFORE UPDATE ON public.homework
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_submissions_updated_at BEFORE UPDATE ON public.submissions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_exams_updated_at BEFORE UPDATE ON public.exams
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_grades_updated_at BEFORE UPDATE ON public.grades
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_fees_updated_at BEFORE UPDATE ON public.fees
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
\n\n-- =========================================\n-- Migration: 20260308130029_68e8d800-c06a-4518-abe9-7d6e84069241.sql\n-- =========================================\n\n
-- Add unique student number
ALTER TABLE public.students ADD COLUMN student_number text UNIQUE;

-- Auto-generate student numbers for existing students
CREATE OR REPLACE FUNCTION public.generate_student_number()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  next_num integer;
BEGIN
  SELECT COALESCE(MAX(CAST(SUBSTRING(student_number FROM 4) AS integer)), 0) + 1
  INTO next_num
  FROM public.students
  WHERE student_number IS NOT NULL AND student_number LIKE 'STU%';
  
  NEW.student_number := 'STU' || LPAD(next_num::text, 4, '0');
  RETURN NEW;
END;
$$;

CREATE TRIGGER auto_student_number
  BEFORE INSERT ON public.students
  FOR EACH ROW
  WHEN (NEW.student_number IS NULL)
  EXECUTE FUNCTION public.generate_student_number();
\n\n-- =========================================\n-- Migration: 20260308130301_8a3f2faa-cdc9-4f34-99f2-a93327c2f553.sql\n-- =========================================\n\n
-- Login logs table
CREATE TABLE public.login_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  email text,
  full_name text,
  role text,
  logged_in_at timestamptz NOT NULL DEFAULT now(),
  ip_address text
);

ALTER TABLE public.login_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Management can view all login logs" ON public.login_logs
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'management'));

CREATE POLICY "Users can insert their own log" ON public.login_logs
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
\n\n-- =========================================\n-- Migration: 20260308130851_646530dd-b682-4fd4-a2df-ba66469f586b.sql\n-- =========================================\n\n
-- Create helper functions to break RLS recursion

-- Function to get student IDs for a teacher
CREATE OR REPLACE FUNCTION public.get_teacher_student_ids(_user_id uuid)
RETURNS SETOF uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT DISTINCT e.student_id
  FROM enrollments e
  JOIN classes c ON c.id = e.class_id
  JOIN teachers t ON t.id = c.teacher_id
  WHERE t.user_id = _user_id
$$;

-- Function to get class IDs for a teacher
CREATE OR REPLACE FUNCTION public.get_teacher_class_ids(_user_id uuid)
RETURNS SETOF uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT c.id
  FROM classes c
  JOIN teachers t ON t.id = c.teacher_id
  WHERE t.user_id = _user_id
$$;

-- Function to get student IDs for a parent
CREATE OR REPLACE FUNCTION public.get_parent_student_ids(_user_id uuid)
RETURNS SETOF uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT id FROM students WHERE parent_user_id = _user_id
$$;

-- Function to get class IDs for a parent's children
CREATE OR REPLACE FUNCTION public.get_parent_class_ids(_user_id uuid)
RETURNS SETOF uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT DISTINCT e.class_id
  FROM enrollments e
  JOIN students s ON s.id = e.student_id
  WHERE s.parent_user_id = _user_id
$$;

-- Drop and recreate problematic policies on students
DROP POLICY IF EXISTS "Teachers can view students in their classes" ON public.students;
CREATE POLICY "Teachers can view students in their classes" ON public.students
  FOR SELECT TO authenticated
  USING (id IN (SELECT get_teacher_student_ids(auth.uid())));

DROP POLICY IF EXISTS "Parents can view their own children" ON public.students;
CREATE POLICY "Parents can view their own children" ON public.students
  FOR SELECT TO authenticated
  USING (parent_user_id = auth.uid());

-- Fix enrollments policies
DROP POLICY IF EXISTS "Teachers can view enrollments for their classes" ON public.enrollments;
CREATE POLICY "Teachers can view enrollments for their classes" ON public.enrollments
  FOR SELECT TO authenticated
  USING (class_id IN (SELECT get_teacher_class_ids(auth.uid())));

DROP POLICY IF EXISTS "Parents can view their children enrollments" ON public.enrollments;
CREATE POLICY "Parents can view their children enrollments" ON public.enrollments
  FOR SELECT TO authenticated
  USING (student_id IN (SELECT get_parent_student_ids(auth.uid())));

-- Fix classes policies
DROP POLICY IF EXISTS "Teachers can view their classes" ON public.classes;
CREATE POLICY "Teachers can view their classes" ON public.classes
  FOR SELECT TO authenticated
  USING (id IN (SELECT get_teacher_class_ids(auth.uid())));

DROP POLICY IF EXISTS "Parents can view classes of their children" ON public.classes;
CREATE POLICY "Parents can view classes of their children" ON public.classes
  FOR SELECT TO authenticated
  USING (id IN (SELECT get_parent_class_ids(auth.uid())));

-- Fix attendance policies
DROP POLICY IF EXISTS "Teachers can manage attendance for their classes" ON public.attendance;
CREATE POLICY "Teachers can manage attendance for their classes" ON public.attendance
  FOR ALL TO authenticated
  USING (class_id IN (SELECT get_teacher_class_ids(auth.uid())));

DROP POLICY IF EXISTS "Parents can view their children attendance" ON public.attendance;
CREATE POLICY "Parents can view their children attendance" ON public.attendance
  FOR SELECT TO authenticated
  USING (student_id IN (SELECT get_parent_student_ids(auth.uid())));

-- Fix homework policies
DROP POLICY IF EXISTS "Teachers can manage homework for their classes" ON public.homework;
CREATE POLICY "Teachers can manage homework for their classes" ON public.homework
  FOR ALL TO authenticated
  USING (class_id IN (SELECT get_teacher_class_ids(auth.uid())));

DROP POLICY IF EXISTS "Parents can view homework for their children classes" ON public.homework;
CREATE POLICY "Parents can view homework for their children classes" ON public.homework
  FOR SELECT TO authenticated
  USING (class_id IN (SELECT get_parent_class_ids(auth.uid())));

-- Fix submissions policies
DROP POLICY IF EXISTS "Teachers can manage submissions for their classes" ON public.submissions;
CREATE POLICY "Teachers can manage submissions for their classes" ON public.submissions
  FOR ALL TO authenticated
  USING (homework_id IN (
    SELECT h.id FROM homework h WHERE h.class_id IN (SELECT get_teacher_class_ids(auth.uid()))
  ));

DROP POLICY IF EXISTS "Parents can view their children submissions" ON public.submissions;
CREATE POLICY "Parents can view their children submissions" ON public.submissions
  FOR SELECT TO authenticated
  USING (student_id IN (SELECT get_parent_student_ids(auth.uid())));

-- Fix exams policies
DROP POLICY IF EXISTS "Teachers can manage exams for their classes" ON public.exams;
CREATE POLICY "Teachers can manage exams for their classes" ON public.exams
  FOR ALL TO authenticated
  USING (class_id IN (SELECT get_teacher_class_ids(auth.uid())));

DROP POLICY IF EXISTS "Parents can view exams for their children classes" ON public.exams;
CREATE POLICY "Parents can view exams for their children classes" ON public.exams
  FOR SELECT TO authenticated
  USING (class_id IN (SELECT get_parent_class_ids(auth.uid())));

-- Fix grades policies
DROP POLICY IF EXISTS "Teachers can manage grades for their exams" ON public.grades;
CREATE POLICY "Teachers can manage grades for their exams" ON public.grades
  FOR ALL TO authenticated
  USING (exam_id IN (
    SELECT ex.id FROM exams ex WHERE ex.class_id IN (SELECT get_teacher_class_ids(auth.uid()))
  ));

DROP POLICY IF EXISTS "Parents can view their children grades" ON public.grades;
CREATE POLICY "Parents can view their children grades" ON public.grades
  FOR SELECT TO authenticated
  USING (student_id IN (SELECT get_parent_student_ids(auth.uid())));

-- Fix fees policies
DROP POLICY IF EXISTS "Parents can view their children fees" ON public.fees;
CREATE POLICY "Parents can view their children fees" ON public.fees
  FOR SELECT TO authenticated
  USING (student_id IN (SELECT get_parent_student_ids(auth.uid())));
\n\n-- =========================================\n-- Migration: 20260308132235_42893ed8-972e-4f58-90f7-727bc6d13fee.sql\n-- =========================================\n\n
-- Add content_type to homework table for notes/assignments/homework
ALTER TABLE public.homework ADD COLUMN IF NOT EXISTS content_type text NOT NULL DEFAULT 'homework';

-- Create class_schedules table for scheduling class times
CREATE TABLE IF NOT EXISTS public.class_schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  day_of_week integer NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
  start_time time NOT NULL,
  end_time time NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.class_schedules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Management full access class_schedules" ON public.class_schedules FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'management'::app_role));

CREATE POLICY "Teachers can view their class schedules" ON public.class_schedules FOR SELECT TO authenticated
  USING (class_id IN (SELECT get_teacher_class_ids(auth.uid())));

CREATE POLICY "Parents can view their children class schedules" ON public.class_schedules FOR SELECT TO authenticated
  USING (class_id IN (SELECT get_parent_class_ids(auth.uid())));

-- Create notification_logs table
CREATE TABLE IF NOT EXISTS public.notification_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES public.students(id) ON DELETE SET NULL,
  class_id uuid REFERENCES public.classes(id) ON DELETE SET NULL,
  notification_type text NOT NULL,
  message text NOT NULL,
  recipient_phone text,
  status text NOT NULL DEFAULT 'pending',
  error_message text,
  sent_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.notification_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Management full access notification_logs" ON public.notification_logs FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'management'::app_role));

CREATE POLICY "Teachers can view notification logs for their classes" ON public.notification_logs FOR SELECT TO authenticated
  USING (class_id IN (SELECT get_teacher_class_ids(auth.uid())));
\n\n-- =========================================\n-- Migration: 20260308135324_e39921b0-7474-402e-84b8-da7ddb15f168.sql\n-- =========================================\n\nALTER TABLE public.fees ADD COLUMN fee_reminder_exempt boolean NOT NULL DEFAULT false;\n\n-- =========================================\n-- Migration: 20260308135732_6a7d102e-424f-43ef-958b-3ae6900521d8.sql\n-- =========================================\n\n-- Expenses tracker table for management
CREATE TABLE public.expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL DEFAULT 'expense',
  title text NOT NULL,
  description text,
  amount numeric NOT NULL,
  expense_date date NOT NULL DEFAULT CURRENT_DATE,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Management full access expenses"
  ON public.expenses FOR ALL
  TO authenticated
  USING (has_role(auth.uid(), 'management'::app_role))
  WITH CHECK (has_role(auth.uid(), 'management'::app_role));
\n\n-- =========================================\n-- Migration: 20260308170341_c11cbab1-db56-4e31-b55d-1b28103592c2.sql\n-- =========================================\n\n
-- Add bot-related columns to fees
ALTER TABLE public.fees 
  ADD COLUMN IF NOT EXISTS reminder_count integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS reminder_paused_until date,
  ADD COLUMN IF NOT EXISTS razorpay_link text,
  ADD COLUMN IF NOT EXISTS razorpay_payment_id text;

-- Create announcements table for management broadcasts
CREATE TABLE IF NOT EXISTS public.announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  message text NOT NULL,
  target_audience text NOT NULL DEFAULT 'all',
  created_by uuid,
  sent_via_whatsapp boolean NOT NULL DEFAULT false,
  whatsapp_sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Management full access announcements"
  ON public.announcements FOR ALL
  TO authenticated
  USING (has_role(auth.uid(), 'management'::app_role))
  WITH CHECK (has_role(auth.uid(), 'management'::app_role));

CREATE POLICY "Teachers can view announcements"
  ON public.announcements FOR SELECT
  TO authenticated
  USING (has_role(auth.uid(), 'teacher'::app_role));

CREATE POLICY "Parents can view announcements"
  ON public.announcements FOR SELECT
  TO authenticated
  USING (has_role(auth.uid(), 'parent'::app_role));

-- Add fee_id to notification_logs for tracking
ALTER TABLE public.notification_logs 
  ADD COLUMN IF NOT EXISTS fee_id uuid,
  ADD COLUMN IF NOT EXISTS parent_phone text;

-- Add welcome_message_sent to students for enrollment loop prevention
ALTER TABLE public.students 
  ADD COLUMN IF NOT EXISTS welcome_message_sent boolean NOT NULL DEFAULT false;
\n\n-- =========================================\n-- Migration: 20260308182205_3bb4e8eb-dc4f-42a7-a5ca-004cc9a0005f.sql\n-- =========================================\n\n-- Create teacher leave requests table
CREATE TABLE public.teacher_leave_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id uuid NOT NULL REFERENCES public.teachers(id) ON DELETE CASCADE,
  requested_by uuid NOT NULL,
  leave_date date NOT NULL,
  reason text,
  status text NOT NULL DEFAULT 'pending',
  approved_by uuid,
  approved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(teacher_id, leave_date)
);

ALTER TABLE public.teacher_leave_requests ENABLE ROW LEVEL SECURITY;

-- Management full access
CREATE POLICY "Management full access teacher_leave_requests"
  ON public.teacher_leave_requests FOR ALL
  USING (has_role(auth.uid(), 'management'::app_role))
  WITH CHECK (has_role(auth.uid(), 'management'::app_role));

-- Teachers can view and insert their own leave requests
CREATE POLICY "Teachers can view own leave requests"
  ON public.teacher_leave_requests FOR SELECT
  USING (requested_by = auth.uid());

CREATE POLICY "Teachers can insert own leave requests"
  ON public.teacher_leave_requests FOR INSERT
  WITH CHECK (requested_by = auth.uid());

-- Add unique constraint on attendance for upsert
ALTER TABLE public.attendance
  ADD CONSTRAINT attendance_student_class_date_unique
  UNIQUE (student_id, class_id, attendance_date);

-- Trigger for updated_at
CREATE TRIGGER update_teacher_leave_requests_updated_at
  BEFORE UPDATE ON public.teacher_leave_requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();\n\n-- =========================================\n-- Migration: 20260308182700_6bfad3f9-b95b-4ce6-a00c-487aa8b19dc1.sql\n-- =========================================\n\n-- Create storage bucket for homework files
INSERT INTO storage.buckets (id, name, public) VALUES ('homework-files', 'homework-files', true);

-- Add file_url column to homework table
ALTER TABLE public.homework ADD COLUMN file_url text;

-- Storage RLS: management and teachers can upload
CREATE POLICY "Management can upload homework files"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'homework-files' AND has_role(auth.uid(), 'management'::app_role));

CREATE POLICY "Teachers can upload homework files"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'homework-files' AND has_role(auth.uid(), 'teacher'::app_role));

-- Everyone authenticated can view/download
CREATE POLICY "Authenticated users can view homework files"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'homework-files');

-- Management and teachers can delete their uploads
CREATE POLICY "Management can delete homework files"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'homework-files' AND has_role(auth.uid(), 'management'::app_role));

CREATE POLICY "Teachers can delete homework files"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'homework-files' AND has_role(auth.uid(), 'teacher'::app_role));\n\n-- =========================================\n-- Migration: 20260308182936_ad674af4-5665-42fa-8e56-5ded7a506ba8.sql\n-- =========================================\n\n-- Create storage bucket for exam papers
INSERT INTO storage.buckets (id, name, public) VALUES ('exam-papers', 'exam-papers', true);

-- Add question_paper_url to exams table
ALTER TABLE public.exams ADD COLUMN question_paper_url text;

-- Add unique constraint on grades for upsert
ALTER TABLE public.grades ADD CONSTRAINT grades_exam_student_unique UNIQUE (exam_id, student_id);

-- Storage RLS for exam papers
CREATE POLICY "Management can upload exam papers"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'exam-papers' AND has_role(auth.uid(), 'management'::app_role));

CREATE POLICY "Teachers can upload exam papers"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'exam-papers' AND has_role(auth.uid(), 'teacher'::app_role));

CREATE POLICY "Authenticated users can view exam papers"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'exam-papers');

CREATE POLICY "Management can delete exam papers"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'exam-papers' AND has_role(auth.uid(), 'management'::app_role));

CREATE POLICY "Teachers can delete exam papers"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'exam-papers' AND has_role(auth.uid(), 'teacher'::app_role));

-- =========================================
-- Patch: Add missing student_phone column
-- =========================================
ALTER TABLE public.students 
  ADD COLUMN IF NOT EXISTS student_phone text;\n\n-- =========================================\n-- Migration: 20260308183254_2c300feb-f193-4801-806f-9decde18361a.sql\n-- =========================================\n\n-- Schedule changes: substitutes, extra classes, time changes, cancellations
CREATE TABLE public.schedule_changes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  change_date date NOT NULL,
  change_type text NOT NULL DEFAULT 'substitute',
  substitute_teacher_id uuid REFERENCES public.teachers(id),
  original_start_time time,
  original_end_time time,
  new_start_time time,
  new_end_time time,
  reason text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.schedule_changes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Management full access schedule_changes"
  ON public.schedule_changes FOR ALL
  USING (has_role(auth.uid(), 'management'::app_role))
  WITH CHECK (has_role(auth.uid(), 'management'::app_role));

CREATE POLICY "Teachers can view schedule changes for their classes"
  ON public.schedule_changes FOR SELECT
  USING (class_id IN (SELECT get_teacher_class_ids(auth.uid())));

CREATE POLICY "Parents can view schedule changes for their children classes"
  ON public.schedule_changes FOR SELECT
  USING (class_id IN (SELECT get_parent_class_ids(auth.uid())));

CREATE TRIGGER update_schedule_changes_updated_at
  BEFORE UPDATE ON public.schedule_changes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();\n\n-- =========================================\n-- Migration: 20260308193056_24cc505b-5db9-4e2e-8be0-ee0c0489c038.sql\n-- =========================================\n\n
-- Add classroom column to class_schedules
ALTER TABLE public.class_schedules ADD COLUMN IF NOT EXISTS classroom text;

-- Add edit_count to attendance for tracking edits
ALTER TABLE public.attendance ADD COLUMN IF NOT EXISTS edit_count integer NOT NULL DEFAULT 0;

-- Add unique constraint for attendance upsert (safe)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'attendance_student_class_date_unique'
  ) THEN
    ALTER TABLE public.attendance ADD CONSTRAINT attendance_student_class_date_unique
      UNIQUE (student_id, class_id, attendance_date);
  END IF;
END $$;

-- Allow teachers to manage (INSERT/UPDATE/DELETE) class_schedules for their classes
DROP POLICY IF EXISTS "Teachers can view their class schedules" ON public.class_schedules;
CREATE POLICY "Teachers can manage their class schedules"
  ON public.class_schedules
  FOR ALL
  TO authenticated
  USING (class_id IN (SELECT get_teacher_class_ids(auth.uid())))
  WITH CHECK (class_id IN (SELECT get_teacher_class_ids(auth.uid())));
\n\n-- =========================================\n-- Migration: 20260308215725_bf75628f-aa5f-49a6-b789-cca906181e39.sql\n-- =========================================\n\n
-- Create a function to cleanup old login logs (older than 30 days)
CREATE OR REPLACE FUNCTION public.cleanup_old_login_logs()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  DELETE FROM public.login_logs
  WHERE logged_in_at < now() - interval '30 days';
  
  -- Also delete any parent logs that might exist
  DELETE FROM public.login_logs
  WHERE role = 'parent';
END;
$$;

-- Run cleanup now to remove existing old/parent logs
SELECT public.cleanup_old_login_logs();
\n\n-- =========================================\n-- Migration: 20260308230939_e76d65b0-b7a2-4fab-8157-8361e8f3cd16.sql\n-- =========================================\n\nALTER PUBLICATION supabase_realtime ADD TABLE public.fees;\n\n-- =========================================\n-- Migration: 20260309214611_4c572fe1-2ad2-433d-81dd-1e5d7450019a.sql\n-- =========================================\n\nALTER TABLE public.students ADD COLUMN IF NOT EXISTS student_phone text;

-- =========================================
-- Phase 7: WhatsApp OTP Authentication
-- =========================================

CREATE TABLE IF NOT EXISTS public.otp_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phone text NOT NULL,
  otp_code text NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Management can view OTPs (for debugging)
ALTER TABLE public.otp_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Management full access otp" ON public.otp_requests
  FOR ALL USING (public.has_role(auth.uid(), 'management'));

-- =========================================
-- Phase 8: Automated Fees Configuration
-- =========================================

ALTER TABLE public.students ADD COLUMN IF NOT EXISTS monthly_fee numeric NOT NULL DEFAULT 0;