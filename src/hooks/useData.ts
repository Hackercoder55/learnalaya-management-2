import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';

// --- STUDENTS ---
export function useStudents() {
  return useQuery({
    queryKey: ['students'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('students')
        .select('*, enrollments(class_id)')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

// --- TEACHERS ---
export function useTeachers() {
  return useQuery({
    queryKey: ['teachers'],
    queryFn: async () => {
      const { data, error } = await supabase.from('teachers').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

// --- CLASSES ---
export function useClasses() {
  return useQuery({
    queryKey: ['classes'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('classes')
        .select(`
          *,
          teachers(first_name, last_name),
          rooms(id, room_name, floor_or_location, capacity)
        `)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

// --- ROOMS ---
export function useRooms() {
  return useQuery({
    queryKey: ['rooms'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('rooms')
        .select('*')
        .order('room_name', { ascending: true });
      if (error) throw error;
      return data;
    },
  });
}

// --- ATTENDANCE ---
export function useAttendance(date: string, classId: string) {
  return useQuery({
    queryKey: ['attendance', date, classId],
    queryFn: async () => {
      if (!classId) return [];
      const { data, error } = await supabase
        .from('attendance')
        .select('*, students(first_name, last_name)')
        .eq('class_id', classId)
        .eq('attendance_date', date);
      if (error) throw error;
      return data;
    },
    enabled: !!classId && !!date,
  });
}

export function useStudentAttendanceHistory(studentId: string) {
  return useQuery({
    queryKey: ['attendance', 'student', studentId],
    queryFn: async () => {
      if (!studentId) return [];
      const { data, error } = await supabase
        .from('attendance')
        .select('*')
        .eq('student_id', studentId)
        .order('attendance_date', { ascending: true });
      if (error) throw error;
      return data;
    },
    enabled: !!studentId,
  });
}

// --- SCORES ---
export function useStudentScores(studentId: string) {
  return useQuery({
    queryKey: ['scores', studentId],
    queryFn: async () => {
      if (!studentId) return [];
      const { data, error } = await supabase
        .from('student_scores')
        .select('*, classes(class_name)')
        .eq('student_id', studentId)
        .order('exam_date', { ascending: true });
      if (error) throw error;
      return data;
    },
    enabled: !!studentId,
  });
}

export function useClassScores(classId: string) {
  return useQuery({
    queryKey: ['scores', 'class', classId],
    queryFn: async () => {
      if (!classId) return [];
      const { data, error } = await supabase
        .from('student_scores')
        .select('*, students(first_name, last_name)')
        .eq('class_id', classId)
        .order('exam_date', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!classId,
  });
}

export function useAddStudentScores() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (scores: any[]) => {
      const { data, error } = await supabase
        .from('student_scores')
        .insert(scores)
        .select();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scores'] });
    },
  });
}

export function useRecentExams() {
  return useQuery({
    queryKey: ['recent_exams'],
    queryFn: async () => {
      // Grouping in client side since there's no dedicated exams table
      const { data, error } = await supabase
        .from('student_scores')
        .select('exam_name, exam_date, total_score, class_id, classes(class_name)')
        .order('exam_date', { ascending: false });
      if (error) throw error;
      
      // Deduplicate by exam_name + class_id
      const uniqueExams = [];
      const seen = new Set();
      for (const d of data) {
        const key = `${d.exam_name}-${d.class_id}`;
        if (!seen.has(key)) {
          seen.add(key);
          uniqueExams.push(d);
        }
      }
      return uniqueExams;
    },
  });
}

// --- HOMEWORK ---
export function useHomework() {
  return useQuery({
    queryKey: ['homework'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('homework')
        .select('*, classes(class_name)')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

// --- FEES ---
export function useFees() {
  return useQuery({
    queryKey: ['fees'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('fees')
        .select('*, students(first_name, last_name)')
        .order('due_date', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

// ==========================================
// PARENT SPECIFIC QUERIES
// ==========================================

export function useParentChildren() {
  return useQuery({
    queryKey: ['parent_children'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];
      const { data, error } = await supabase
        .from('students')
        .select('*, enrollments(class_id, classes(class_name, subject, grade_level, teachers(first_name, last_name), rooms(room_name, floor_or_location)))')
        .eq('parent_user_id', user.id);
      if (error) throw error;
      return data;
    },
  });
}

export function useStudentAttendance(studentId: string | null) {
  return useQuery({
    queryKey: ['student_attendance', studentId],
    queryFn: async () => {
      if (!studentId) return [];
      const { data, error } = await supabase
        .from('attendance')
        .select('*, classes(class_name)')
        .eq('student_id', studentId)
        .order('attendance_date', { ascending: false })
        .limit(30); // Last 30 days
      if (error) throw error;
      return data;
    },
    enabled: !!studentId,
  });
}

export function useStudentFees(studentId: string | null) {
  return useQuery({
    queryKey: ['student_fees', studentId],
    queryFn: async () => {
      if (!studentId) return [];
      const { data, error } = await supabase
        .from('fees')
        .select('*')
        .eq('student_id', studentId)
        .order('due_date', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!studentId,
  });
}

// ==========================================
// MUTATIONS
// ==========================================

export function useAddStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { student: any, classIds: string[] }) => {
      // 1. Insert student
      const { data: studentData, error: studentError } = await supabase.from('students').insert([payload.student]).select();
      if (studentError) throw studentError;
      
      const newStudent = studentData[0];
      
      // 2. Create enrollments if classes were selected
      if (payload.classIds && payload.classIds.length > 0) {
        const enrollments = payload.classIds.map(classId => ({
          student_id: newStudent.id,
          class_id: classId
        }));
        
        const { error: enrollError } = await supabase.from('enrollments').insert(enrollments);
        if (enrollError) throw enrollError;
      }
      
      return newStudent;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['enrollments'] });
    },
  });
}

export function useAddTeacher() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (newTeacher: any) => {
      const { data, error } = await supabase.from('teachers').insert([newTeacher]).select();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
    },
  });
}

export function useAddClass() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (newClass: any) => {
      const { data, error } = await supabase.from('classes').insert([newClass]).select();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['classes'] });
    },
  });
}

export function useAddRoom() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (newRoom: any) => {
      const { data, error } = await supabase.from('rooms').insert([newRoom]).select();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
    },
  });
}

export function useUpdateClass() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      const { error } = await supabase.from('classes').update(updates).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['classes'] });
    },
  });
}

export function useSaveAttendance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ records, date, classId }: { records: any[], date: string, classId: string }) => {
      // Upsert the records
      const { data, error } = await supabase.from('attendance').upsert(records, { 
        onConflict: 'student_id,class_id,attendance_date' 
      }).select();
      
      if (error) throw error;
      return { data, records };
    },
    onSuccess: (result, variables) => {
      queryClient.invalidateQueries({ queryKey: ['attendance', variables.date, variables.classId] });
      
      // Trigger Instant Absence Alerts
      const absentStudentIds = result.records
        .filter(r => r.status === 'absent')
        .map(r => r.student_id);
        
      if (absentStudentIds.length > 0) {
        // Ping the Python Bot
        fetch('http://localhost:8000/trigger-absence', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ student_ids: absentStudentIds })
        }).catch(err => console.error("Failed to trigger absence alerts:", err));
      }
    },
  });
}

export function useAddHomework() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (newHomework: any) => {
      const { data, error } = await supabase.from('homework').insert([newHomework]).select();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['homework'] });
    },
  });
}

export function useUpdateStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, student, classIds }: { id: string; student: any; classIds: string[] }) => {
      // 1. Update the student record
      const { error: updateError } = await supabase.from('students').update(student).eq('id', id);
      if (updateError) throw updateError;

      // 2. Replace enrollments: delete old, insert new
      await supabase.from('enrollments').delete().eq('student_id', id);
      if (classIds.length > 0) {
        const enrollments = classIds.map(classId => ({ student_id: id, class_id: classId }));
        const { error: enrollError } = await supabase.from('enrollments').insert(enrollments);
        if (enrollError) throw enrollError;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['enrollments'] });
    },
  });
}

export function useUpdateTeacher() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, teacher }: { id: string; teacher: any }) => {
      const { error } = await supabase.from('teachers').update(teacher).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
    },
  });
}

// --- TEACHER LEAVES ---
export function useTeacherLeaves() {
  return useQuery({
    queryKey: ['teacher_leaves'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('teacher_leaves')
        .select(`
          *,
          teachers:teacher_id(first_name, last_name),
          substitute:substitute_teacher_id(first_name, last_name),
          classes(class_name)
        `)
        .order('from_date', { ascending: true });
      if (error) throw error;
      return data;
    },
  });
}

export function useAddTeacherLeave() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (leave: any) => {
      const { data, error } = await supabase
        .from('teacher_leaves')
        .insert([leave])
        .select();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher_leaves'] });
    },
  });
}

export function useDeleteTeacherLeave() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('teacher_leaves').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher_leaves'] });
    },
  });
}

export function useTeacherLeaveHistory(teacherId: string) {
  return useQuery({
    queryKey: ['teacher_leaves', teacherId],
    queryFn: async () => {
      if (!teacherId) return [];
      const { data, error } = await supabase
        .from('teacher_leaves')
        .select('*')
        .eq('teacher_id', teacherId)
        .order('from_date', { ascending: true });
      if (error) throw error;
      return data;
    },
    enabled: !!teacherId,
  });
}
