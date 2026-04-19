import { BookOpen, CalendarCheck, Clock, CreditCard } from 'lucide-react';

export default function ParentDashboard() {
  const stats = [
    { name: 'Attendance Rate', value: '96%', icon: CalendarCheck },
    { name: 'Upcoming Exams', value: '1', icon: Clock },
    { name: 'Pending Homework', value: '2', icon: BookOpen },
    { name: 'Fee Status', value: 'Paid', icon: CreditCard },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 rounded-2xl relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-teal-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-neutral-400 dark:text-neutral-400">{stat.name}</p>
                  <p className="text-3xl font-bold text-neutral-900 dark:text-white mt-2">{stat.value}</p>
                </div>
                <div className="p-3 bg-neutral-100 dark:bg-neutral-800 rounded-xl">
                  <Icon className="w-6 h-6 text-emerald-400" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6">
          <h3 className="text-lg font-medium text-neutral-900 dark:text-white mb-6">Recent Grades & Feedback</h3>
          <div className="space-y-4 text-neutral-400 dark:text-neutral-400 text-sm">
            <p>Your child's grades will appear here...</p>
          </div>
        </div>

        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6">
          <h3 className="text-lg font-medium text-neutral-900 dark:text-white mb-6">Announcements</h3>
          <div className="space-y-4 text-neutral-400 dark:text-neutral-400 text-sm">
            <p>No new announcements...</p>
          </div>
        </div>
      </div>
    </div>
  );
}
