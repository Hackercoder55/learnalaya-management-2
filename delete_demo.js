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

async function deleteDemoData() {
  console.log("Deleting demo data...");
  
  const { data: { users } } = await supabase.auth.admin.listUsers();
  const teacherUser = users.find(u => u.email === 'teacher_demo@learnalaya.com');
  const parentUser = users.find(u => u.email === 'parent_demo@learnalaya.com');

  // Delete student (Demo Student by parent_phone)
  const { data: students } = await supabase.from('students').select('id').eq('parent_phone', '9999999997');
  if (students?.length) {
    const studentId = students[0].id;
    await supabase.from('fees').delete().eq('student_id', studentId);
    await supabase.from('enrollments').delete().eq('student_id', studentId);
    await supabase.from('attendance').delete().eq('student_id', studentId);
    await supabase.from('students').delete().eq('id', studentId);
    console.log("Demo Student deleted.");
  }

  // Delete teacher record
  if (teacherUser) {
    await supabase.from('teachers').delete().eq('user_id', teacherUser.id);
    await supabase.from('user_roles').delete().eq('user_id', teacherUser.id);
    await supabase.auth.admin.deleteUser(teacherUser.id);
    console.log("Demo Teacher deleted.");
  }

  // Delete parent user
  if (parentUser) {
    await supabase.from('user_roles').delete().eq('user_id', parentUser.id);
    await supabase.auth.admin.deleteUser(parentUser.id);
    console.log("Demo Parent deleted.");
  }

  console.log("All demo data cleaned up!");
}

deleteDemoData();
