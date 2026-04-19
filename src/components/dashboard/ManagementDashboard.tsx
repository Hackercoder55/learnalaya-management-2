import { Users, GraduationCap, DollarSign, BookOpen, Loader2 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useStudents, useTeachers, useFees, useClasses } from '../../hooks/useData';

const placeholderData = [
  { name: 'Jan', revenue: 4000, students: 240 },
  { name: 'Feb', revenue: 3000, students: 238 },
  { name: 'Mar', revenue: 2000, students: 235 },
  { name: 'Apr', revenue: 2780, students: 245 },
  { name: 'May', revenue: 1890, students: 242 },
  { name: 'Jun', revenue: 2390, students: 255 },
  { name: 'Jul', revenue: 3490, students: 260 },
];

export default function ManagementDashboard() {
  const { data: students, isLoading: isLoadingStudents } = useStudents();
  const { data: teachers, isLoading: isLoadingTeachers } = useTeachers();
  const { data: fees, isLoading: isLoadingFees } = useFees();
  const { data: classes, isLoading: isLoadingClasses } = useClasses();

  const isLoading = isLoadingStudents || isLoadingTeachers || isLoadingFees || isLoadingClasses;

  // Calculate stats
  const activeStudentsCount = students?.filter(s => s.is_active).length || 0;
  const activeTeachersCount = teachers?.filter(t => t.is_active).length || 0;
  const totalClassesCount = classes?.filter(c => c.is_active).length || 0;
  
  // Calculate revenue (Pending Dues)
  const pendingFees = fees?.filter(f => f.status === 'unpaid' || f.status === 'overdue') || [];
  const totalPendingRevenue = pendingFees.reduce((sum, fee) => sum + Number(fee.amount), 0);

  const stats = [
    { name: 'Total Active Students', value: activeStudentsCount.toString(), icon: Users, color: 'text-violet-400', bg: 'bg-violet-500/10' },
    { name: 'Active Teachers', value: activeTeachersCount.toString(), icon: GraduationCap, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { name: 'Total Classes', value: totalClassesCount.toString(), icon: BookOpen, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { name: 'Pending Revenue', value: `₹${totalPendingRevenue.toLocaleString('en-IN')}`, icon: DollarSign, color: 'text-amber-400', bg: 'bg-amber-500/10' },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 rounded-2xl relative overflow-hidden group">
              <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity ${stat.bg.replace('10', '5')}`} />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-neutral-400 dark:text-neutral-400">{stat.name}</p>
                  <p className="text-3xl font-bold text-neutral-900 dark:text-white mt-2">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-xl ${stat.bg}`}>
                  <Icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6">
          <h3 className="text-lg font-medium text-neutral-900 dark:text-white mb-6">Revenue & Growth Overview (Historical)</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={placeholderData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#a78bfa" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#52525b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#52525b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px' }}
                  itemStyle={{ color: '#e4e4e7' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#a78bfa" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Actions / Recent Activity */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6">
          <h3 className="text-lg font-medium text-neutral-900 dark:text-white mb-6">Recent Activity</h3>
          <div className="space-y-4">
            {[
              { title: 'New Student Enrollment', time: '2 hours ago', icon: Users, color: 'text-blue-400', bg: 'bg-blue-400/10' },
              { title: 'Fee Payment Received', time: '3 hours ago', icon: DollarSign, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
              { title: 'New Announcement Posted', time: '5 hours ago', icon: Users, color: 'text-violet-400', bg: 'bg-violet-400/10' },
              { title: 'Teacher Leave Request', time: 'Yesterday', icon: GraduationCap, color: 'text-amber-400', bg: 'bg-amber-400/10' },
            ].map((activity, i) => {
              const Icon = activity.icon;
              return (
                <div key={i} className="flex items-start gap-4">
                  <div className={`p-2 rounded-lg ${activity.bg}`}>
                    <Icon className={`w-4 h-4 ${activity.color}`} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-neutral-200">{activity.title}</p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">{activity.time}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
