import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const envFile = fs.readFileSync('.env', 'utf-8');
const env = {};
envFile.split('\n').forEach(line => {
  let [key, val] = line.split('=');
  if (key && val) env[key.trim()] = val.trim().replace('\r', '');
});

const supabase = createClient(
  env['VITE_SUPABASE_URL'],
  env['SUPABASE_SERVICE_ROLE_KEY']
);

async function seed() {
  const { data: { users } } = await supabase.auth.admin.listUsers();

  // ── TEACHER ──────────────────────────────────────────────
  let teacherId = users.find(u => u.email === 'teacher_demo@learnalaya.com')?.id;

  if (!teacherId) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: 'teacher_demo@learnalaya.com',
      password: 'password123',
      email_confirm: true,
    });
    if (error) { console.error('Teacher auth error:', error.message); }
    else { teacherId = data.user.id; console.log('Teacher auth created:', teacherId); }
  } else {
    console.log('Teacher auth already exists:', teacherId);
  }

  if (teacherId) {
    await supabase.from('user_roles').upsert({ user_id: teacherId, role: 'teacher' }, { onConflict: 'user_id' });

    const existing = await supabase.from('teachers').select('id').eq('email', 'teacher_demo@learnalaya.com');
    if (!existing.data?.length) {
      const { error } = await supabase.from('teachers').insert({
        user_id: teacherId,
        first_name: 'Demo',
        last_name: 'Teacher',
        email: 'teacher_demo@learnalaya.com',
        phone: '9999999998',
        subjects: ['Mathematics', 'Physics'],
        is_active: true,
      });
      if (error) console.error('Teacher insert error:', error.message);
      else console.log('Teacher profile created!');
    } else {
      console.log('Teacher profile already exists.');
    }
  }

  // ── PARENT ───────────────────────────────────────────────
  let parentId = users.find(u => u.email === 'parent_demo@learnalaya.com')?.id;

  if (!parentId) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: 'parent_demo@learnalaya.com',
      password: 'password123',
      email_confirm: true,
    });
    if (error) { console.error('Parent auth error:', error.message); }
    else { parentId = data.user.id; console.log('Parent auth created:', parentId); }
  } else {
    console.log('Parent auth already exists:', parentId);
  }

  if (parentId) {
    await supabase.from('user_roles').upsert({ user_id: parentId, role: 'parent' }, { onConflict: 'user_id' });

    const existing = await supabase.from('students').select('id').eq('parent_phone', '9999999997');
    if (!existing.data?.length) {
      // Fetch any available class
      const { data: classes } = await supabase.from('classes').select('id').limit(1);
      const classId = classes?.[0]?.id;

      const { data: studentData, error: sErr } = await supabase.from('students').insert({
        first_name: 'Demo',
        last_name: 'Student',
        student_phone: '9999999996',
        parent_name: 'Demo Parent',
        parent_phone: '9999999997',
        parent_user_id: parentId,
        is_active: true,
        monthly_fee: 1500,
      }).select();

      if (sErr) { console.error('Student insert error:', sErr.message); }
      else {
        const studentId = studentData[0].id;
        if (classId) {
          await supabase.from('enrollments').insert({ student_id: studentId, class_id: classId });
        }
        await supabase.from('fees').insert({
          student_id: studentId,
          amount: 1500,
          due_date: '2026-05-01',
          status: 'unpaid',
          fee_type: 'tuition',
        });
        console.log('Student + fees created!');
      }
    } else {
      // Already exists — just make sure parent_user_id is set
      await supabase.from('students').update({ parent_user_id: parentId }).eq('parent_phone', '9999999997');
      console.log('Student already exists, parent_user_id updated.');
    }
  }

  console.log('\nDone! Credentials:');
  console.log('  Teacher → teacher_demo@learnalaya.com / password123');
  console.log('  Parent  → parent_demo@learnalaya.com  / password123');
}

seed();
