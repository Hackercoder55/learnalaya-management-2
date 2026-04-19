import { useAuth } from '../contexts/AuthContext';
import ManagementDashboard from '../components/dashboard/ManagementDashboard';
import TeacherDashboard from '../components/dashboard/TeacherDashboard';
import ParentDashboard from '../components/dashboard/ParentDashboard';

export default function Dashboard() {
  const { role, user } = useAuth();

  if (!role) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-neutral-400 dark:text-neutral-400">
        <p className="text-xl">Your account is pending role assignment.</p>
        <p className="text-sm mt-2">Please contact administration.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-white">Dashboard</h1>
          <p className="text-neutral-400 dark:text-neutral-400 mt-1">
            Welcome back, {user?.email}
          </p>
        </div>
      </div>

      {role === 'management' && <ManagementDashboard />}
      {role === 'teacher' && <TeacherDashboard />}
      {role === 'parent' && <ParentDashboard />}
    </div>
  );
}
