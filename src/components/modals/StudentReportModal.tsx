import { X, Loader2, BookOpen, Clock, Calendar, BarChart2 } from 'lucide-react';
import { useStudentAttendanceHistory, useStudentScores } from '../../hooks/useData';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';

interface StudentReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: any | null;
}

const COLORS = {
  present: '#34d399', // emerald-400
  absent: '#f87171',  // red-400
  late: '#fbbf24',    // amber-400
};

export default function StudentReportModal({ isOpen, onClose, student }: StudentReportModalProps) {
  const { data: attendanceHistory, isLoading: loadingAtt } = useStudentAttendanceHistory(student?.id || '');
  const { data: scores, isLoading: loadingScores } = useStudentScores(student?.id || '');

  if (!isOpen || !student) return null;

  const isLoading = loadingAtt || loadingScores;

  // Process Attendance Data
  const attStats = { present: 0, absent: 0, late: 0 };
  attendanceHistory?.forEach(r => {
    if (r.status === 'present') attStats.present++;
    if (r.status === 'absent') attStats.absent++;
    if (r.status === 'late') attStats.late++;
  });
  
  const totalDays = attStats.present + attStats.absent + attStats.late;
  const attendancePercentage = totalDays === 0 ? 0 : Math.round(((attStats.present + attStats.late) / totalDays) * 100);

  const pieData = [
    { name: 'Present', value: attStats.present, color: COLORS.present },
    { name: 'Absent', value: attStats.absent, color: COLORS.absent },
    { name: 'Late', value: attStats.late, color: COLORS.late },
  ].filter(d => d.value > 0);

  // Process Performance Data (Scores)
  const lineData = scores?.map(s => ({
    name: s.exam_name,
    score: Number(((s.score_obtained / s.total_score) * 100).toFixed(1)),
    date: s.exam_date,
    class: s.classes?.class_name,
  })) || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 border-b border-neutral-200 dark:border-neutral-800 flex justify-between items-start bg-neutral-50 dark:bg-neutral-950/50">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-violet-500/10 flex items-center justify-center">
                <span className="text-xl font-bold text-violet-500">{student.first_name[0]}{student.last_name[0]}</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">
                  {student.first_name} {student.last_name}
                </h2>
                <div className="flex items-center gap-4 text-sm text-neutral-500 dark:text-neutral-400 mt-1">
                  <span className="flex items-center gap-1.5"><BookOpen className="w-4 h-4" /> Grade {student.grade_level || 'N/A'}</span>
                  <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> Enrolled: {new Date(student.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-800 rounded-xl transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Attendance Section */}
              <div className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-emerald-500" /> Attendance Overview
                  </h3>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-emerald-500">{attendancePercentage}%</p>
                    <p className="text-xs text-neutral-500">Overall Attendance</p>
                  </div>
                </div>

                {totalDays === 0 ? (
                  <div className="h-48 flex items-center justify-center text-sm text-neutral-400">No attendance data yet.</div>
                ) : (
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#171717', borderColor: '#262626', borderRadius: '8px' }}
                          itemStyle={{ color: '#e5e5e5' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
                
                {totalDays > 0 && (
                  <div className="flex justify-center gap-6 mt-4 border-t border-neutral-200 dark:border-neutral-800 pt-4">
                    <div className="text-center">
                      <p className="text-lg font-bold text-emerald-400">{attStats.present}</p>
                      <p className="text-xs text-neutral-500 uppercase">Present</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold text-red-400">{attStats.absent}</p>
                      <p className="text-xs text-neutral-500 uppercase">Absent</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold text-amber-400">{attStats.late}</p>
                      <p className="text-xs text-neutral-500 uppercase">Late</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Performance Section */}
              <div className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                    <BarChart2 className="w-5 h-5 text-violet-500" /> Academic Performance
                  </h3>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-violet-500">
                      {lineData.length > 0 ? `${Math.round(lineData.reduce((acc, curr) => acc + curr.score, 0) / lineData.length)}%` : 'N/A'}
                    </p>
                    <p className="text-xs text-neutral-500">Avg Score</p>
                  </div>
                </div>

                {lineData.length === 0 ? (
                  <div className="h-48 flex items-center justify-center text-sm text-neutral-400 text-center">
                    No exam scores recorded yet.<br/>Management or Teachers can add scores.
                  </div>
                ) : (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={lineData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#404040" vertical={false} />
                        <XAxis 
                          dataKey="name" 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fill: '#737373', fontSize: 12 }} 
                          dy={10}
                        />
                        <YAxis 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fill: '#737373', fontSize: 12 }} 
                          domain={[0, 100]} 
                        />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#171717', borderColor: '#262626', borderRadius: '8px' }}
                          labelStyle={{ color: '#a3a3a3', marginBottom: '4px' }}
                          formatter={(value: number) => [`${value}%`, 'Score']}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="score" 
                          stroke="#8b5cf6" 
                          strokeWidth={3}
                          dot={{ r: 4, fill: '#8b5cf6', strokeWidth: 2, stroke: '#171717' }}
                          activeDot={{ r: 6, fill: '#c4b5fd' }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

            </div>
          )}
        </div>
      </div>
    </div>
  );
}
