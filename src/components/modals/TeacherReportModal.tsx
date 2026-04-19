import { X, Loader2, Calendar, BookOpen, GraduationCap } from 'lucide-react';
import { useTeacherLeaveHistory, useClasses } from '../../hooks/useData';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface TeacherReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  teacher: any | null;
}

export default function TeacherReportModal({ isOpen, onClose, teacher }: TeacherReportModalProps) {
  const { data: leaves, isLoading: loadingLeaves } = useTeacherLeaveHistory(teacher?.id || '');
  const { data: classes, isLoading: loadingClasses } = useClasses();

  if (!isOpen || !teacher) return null;

  const isLoading = loadingLeaves || loadingClasses;

  // Process class load
  const assignedClasses = classes?.filter(c => c.teacher_id === teacher.id) || [];
  const totalStudents = assignedClasses.reduce((acc, cls) => acc + ((cls as any).students?.length || 0), 0);

  // Process leave stats (Basic representation)
  // For a real app, this would calculate working days in a month vs leaves taken.
  // Here we'll just tally total leave days taken.
  let leaveDays = 0;
  leaves?.forEach(l => {
    const from = new Date(l.from_date);
    const to = new Date(l.to_date);
    const diffTime = Math.abs(to.getTime() - from.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; 
    leaveDays += diffDays;
  });

  const activeDays = 180; // Mocking a standard 180 day school year base
  const daysPresent = Math.max(0, activeDays - leaveDays);

  const barData = [
    { name: 'Days Present', value: daysPresent, color: '#34d399' },
    { name: 'Leaves Taken', value: leaveDays, color: '#f87171' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-neutral-200 dark:border-neutral-800 flex justify-between items-start bg-neutral-50 dark:bg-neutral-950/50">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center">
                <span className="text-xl font-bold text-emerald-500">{teacher.first_name[0]}{teacher.last_name[0]}</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">
                  {teacher.first_name} {teacher.last_name}
                </h2>
                <div className="flex items-center gap-4 text-sm text-neutral-500 dark:text-neutral-400 mt-1">
                  <span className="flex items-center gap-1.5"><GraduationCap className="w-4 h-4" /> {teacher.subjects?.join(', ') || 'No subjects'}</span>
                </div>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-800 rounded-xl transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {isLoading ? (
            <div className="flex justify-center items-center h-48">
              <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
            </div>
          ) : (
            <>
              {/* Stats Row */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-neutral-500 uppercase font-bold tracking-wider">Classes Taught</p>
                    <p className="text-2xl font-bold text-neutral-900 dark:text-white mt-1">{assignedClasses.length}</p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-blue-400" />
                  </div>
                </div>
                <div className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-neutral-500 uppercase font-bold tracking-wider">Total Leave Days</p>
                    <p className="text-2xl font-bold text-red-500 mt-1">{leaveDays}</p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-red-400" />
                  </div>
                </div>
              </div>

              {/* Attendance Chart */}
              <div className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6">
                <h3 className="text-base font-bold text-neutral-900 dark:text-white mb-6">Attendance & Leave History</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={barData} layout="vertical" margin={{ top: 0, right: 30, left: 20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#404040" horizontal={false} />
                      <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#737373', fontSize: 12 }} />
                      <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#737373', fontSize: 12 }} width={100} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#171717', borderColor: '#262626', borderRadius: '8px' }}
                        itemStyle={{ color: '#e5e5e5' }}
                        cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                      />
                      <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={30}>
                        {barData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </>
          )}
        </div>
      </div>
    </div>
  );
}
