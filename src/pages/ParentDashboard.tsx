import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  useParentChildren, 
  useStudentAttendance, 
  useStudentFees 
} from '../hooks/useData';
import { 
  User, Calendar as CalendarIcon, Wallet, 
  BookOpen, Clock, CheckCircle2, XCircle, AlertCircle, Loader2, MapPin, UserCheck, DoorOpen
} from 'lucide-react';
import { format } from 'date-fns';
import { formatSchedule } from '../components/SchedulePicker';

export default function ParentDashboard() {
  const { user } = useAuth();
  const { data: children, isLoading: isLoadingChildren } = useParentChildren();
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null);

  // Auto-select first child when data loads
  useEffect(() => {
    if (children && children.length > 0 && !selectedChildId) {
      setSelectedChildId(children[0].id);
    }
  }, [children, selectedChildId]);

  const { data: attendance, isLoading: isLoadingAttendance } = useStudentAttendance(selectedChildId);
  const { data: fees, isLoading: isLoadingFees } = useStudentFees(selectedChildId);

  const selectedChild = children?.find(c => c.id === selectedChildId);

  if (isLoadingChildren) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="w-8 h-8 text-violet-500 animate-spin" />
      </div>
    );
  }

  if (!children || children.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] text-center px-4">
        <div className="w-16 h-16 bg-neutral-100 dark:bg-neutral-800 rounded-full flex items-center justify-center mb-4">
          <User className="w-8 h-8 text-neutral-400 dark:text-neutral-400" />
        </div>
        <h2 className="text-xl font-bold text-neutral-900 dark:text-white mb-2">No Students Linked</h2>
        <p className="text-neutral-400 dark:text-neutral-400 max-w-sm">
          We couldn't find any students linked to your account. Please contact the management.
        </p>
      </div>
    );
  }

  // Calculate quick stats
  const presentDays = attendance?.filter(a => a.status === 'present').length || 0;
  const totalDays = attendance?.length || 0;
  const attendancePercentage = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0;
  
  const pendingFees = fees?.filter(f => f.status === 'unpaid' || f.status === 'overdue') || [];
  const totalPendingAmount = pendingFees.reduce((sum, fee) => sum + fee.amount, 0);

  return (
    <div className="space-y-6 pb-20 md:pb-6">
      
      {/* Header & Profile Switcher */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">Student Dashboard</h1>
          <p className="text-sm text-neutral-400 dark:text-neutral-400 mt-1">Track attendance, fees, and progress.</p>
        </div>

        {children.length > 1 ? (
          <div className="w-full sm:w-auto relative">
            <select 
              value={selectedChildId || ''}
              onChange={(e) => setSelectedChildId(e.target.value)}
              className="w-full sm:w-64 appearance-none bg-neutral-50 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white rounded-xl pl-10 pr-10 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              {children.map(child => (
                <option key={child.id} value={child.id}>
                  {child.first_name} {child.last_name}
                </option>
              ))}
            </select>
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-violet-400" />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg className="w-4 h-4 text-neutral-400 dark:text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </div>
          </div>
        ) : (
          <div className="flex items-center px-4 py-2 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl">
            <User className="w-4 h-4 text-violet-400 mr-2" />
            <span className="text-neutral-900 dark:text-white font-medium">{selectedChild?.first_name} {selectedChild?.last_name}</span>
          </div>
        )}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Attendance Stat */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 relative overflow-hidden">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-violet-500/10 rounded-full blur-xl pointer-events-none"></div>
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 rounded-xl bg-violet-500/20 text-violet-400">
              <CalendarIcon className="w-6 h-6" />
            </div>
            {attendancePercentage >= 75 ? (
              <span className="px-2 py-1 bg-emerald-500/10 text-emerald-400 text-xs font-medium rounded-lg flex items-center border border-emerald-500/20">
                <CheckCircle2 className="w-3 h-3 mr-1" /> Good
              </span>
            ) : (
              <span className="px-2 py-1 bg-red-500/10 text-red-400 text-xs font-medium rounded-lg flex items-center border border-red-500/20">
                <AlertCircle className="w-3 h-3 mr-1" /> Needs Attention
              </span>
            )}
          </div>
          <h3 className="text-3xl font-bold text-neutral-900 dark:text-white">{attendancePercentage}%</h3>
          <p className="text-sm text-neutral-400 dark:text-neutral-400 mt-1">Attendance (Last 30 Days)</p>
        </div>

        {/* Fees Stat */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 relative overflow-hidden">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-amber-500/10 rounded-full blur-xl pointer-events-none"></div>
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 rounded-xl bg-amber-500/20 text-amber-400">
              <Wallet className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-3xl font-bold text-neutral-900 dark:text-white">₹{totalPendingAmount.toLocaleString('en-IN')}</h3>
          <p className="text-sm text-neutral-400 dark:text-neutral-400 mt-1">Pending Fees</p>
        </div>

        {/* Classes Stat */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 relative overflow-hidden">
           <div className="absolute -right-4 -top-4 w-24 h-24 bg-blue-500/10 rounded-full blur-xl pointer-events-none"></div>
           <div className="flex justify-between items-start mb-4">
             <div className="p-3 rounded-xl bg-blue-500/20 text-blue-400">
               <BookOpen className="w-6 h-6" />
             </div>
           </div>
           <h3 className="text-xl font-bold text-neutral-900 dark:text-white truncate">
             {selectedChild?.enrollments?.[0]?.classes?.class_name || 'Not Assigned'}
           </h3>
           <p className="text-sm text-neutral-400 dark:text-neutral-400 mt-1">Primary Class</p>
        </div>
      </div>

      {/* My Child's Classes — Room + Teacher info */}
      {selectedChild?.enrollments && selectedChild.enrollments.length > 0 && (
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5">
          <h2 className="text-base font-bold text-neutral-900 dark:text-white flex items-center mb-4">
            <BookOpen className="w-4 h-4 mr-2 text-violet-400" />
            {selectedChild.first_name}'s Classes
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {selectedChild.enrollments.map((enr: any) => {
              const cls = enr.classes;
              if (!cls) return null;
              const room = cls.rooms;
              const teacher = cls.teachers;
              return (
                <div key={enr.class_id} className="flex items-start gap-3 p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950">
                  <div className="p-2 bg-violet-500/10 rounded-lg flex-shrink-0">
                    <BookOpen className="w-4 h-4 text-violet-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-neutral-900 dark:text-white truncate">{cls.class_name}</p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">{cls.subject} · Grade {cls.grade_level}</p>
                    {teacher && (
                      <p className="text-xs text-violet-400 mt-1 flex items-center gap-1">
                        <UserCheck className="w-3 h-3" />
                        {teacher.first_name} {teacher.last_name}
                      </p>
                    )}
                    {room ? (
                      <p className="text-xs text-emerald-400 mt-0.5 flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {room.room_name}{room.floor_or_location ? ` · ${room.floor_or_location}` : ''}
                      </p>
                    ) : (
                      <p className="text-xs text-neutral-400 mt-0.5 flex items-center gap-1">
                        <DoorOpen className="w-3 h-3" />
                        Room not assigned yet
                      </p>
                    )}
                    {cls.schedule && (
                      <p className="text-xs text-amber-400 mt-0.5 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatSchedule(cls.schedule)}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Content Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Recent Attendance */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden flex flex-col h-96">
          <div className="p-5 border-b border-neutral-200 dark:border-neutral-800">
            <h2 className="text-lg font-bold text-neutral-900 dark:text-white flex items-center">
              <CalendarIcon className="w-5 h-5 mr-2 text-violet-400" />
              Recent Attendance
            </h2>
          </div>
          <div className="overflow-y-auto flex-1 p-2">
            {isLoadingAttendance ? (
              <div className="flex justify-center items-center h-full"><Loader2 className="w-6 h-6 animate-spin text-neutral-500 dark:text-neutral-400"/></div>
            ) : attendance && attendance.length > 0 ? (
              <div className="space-y-2">
                {attendance.map((record) => (
                  <div key={record.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-neutral-100 dark:bg-neutral-100/50 dark:bg-neutral-800/50 transition-colors">
                    <div className="flex items-center">
                      <div className={`p-2 rounded-lg mr-3 ${
                        record.status === 'present' ? 'bg-emerald-500/20 text-emerald-400' :
                        record.status === 'absent' ? 'bg-red-500/20 text-red-400' :
                        'bg-amber-500/20 text-amber-400'
                      }`}>
                        {record.status === 'present' && <CheckCircle2 className="w-4 h-4" />}
                        {record.status === 'absent' && <XCircle className="w-4 h-4" />}
                        {record.status === 'late' && <Clock className="w-4 h-4" />}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-neutral-900 dark:text-white">
                          {format(new Date(record.attendance_date), 'MMM dd, yyyy')}
                        </p>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">{record.classes?.class_name}</p>
                      </div>
                    </div>
                    <span className="text-xs font-medium uppercase tracking-wider text-neutral-400 dark:text-neutral-400">
                      {record.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-neutral-500 dark:text-neutral-400">
                <CalendarIcon className="w-8 h-8 mb-2 opacity-20" />
                <p className="text-sm">No recent attendance records.</p>
              </div>
            )}
          </div>
        </div>

        {/* Fees Overview */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden flex flex-col h-96">
          <div className="p-5 border-b border-neutral-200 dark:border-neutral-800">
            <h2 className="text-lg font-bold text-neutral-900 dark:text-white flex items-center">
              <Wallet className="w-5 h-5 mr-2 text-amber-400" />
              Fee Records
            </h2>
          </div>
          <div className="overflow-y-auto flex-1 p-2">
            {isLoadingFees ? (
              <div className="flex justify-center items-center h-full"><Loader2 className="w-6 h-6 animate-spin text-neutral-500 dark:text-neutral-400"/></div>
            ) : fees && fees.length > 0 ? (
              <div className="space-y-2">
                {fees.map((fee) => (
                  <div key={fee.id} className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="text-sm font-medium text-neutral-900 dark:text-white capitalize">{fee.fee_type} Fee</h4>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">Due: {format(new Date(fee.due_date), 'MMM dd, yyyy')}</p>
                      </div>
                      <span className={`px-2 py-1 text-xs font-medium rounded-lg border ${
                        fee.status === 'paid' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                        fee.status === 'overdue' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                        'bg-amber-500/10 text-amber-400 border-amber-500/20'
                      }`}>
                        {fee.status.toUpperCase()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center mt-4">
                      <span className="text-lg font-bold text-neutral-900 dark:text-white">₹{fee.amount.toLocaleString('en-IN')}</span>
                      {(fee.status === 'unpaid' || fee.status === 'overdue') && (
                        <button className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-neutral-900 dark:text-white text-sm font-medium rounded-lg transition-colors">
                          Pay Now
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-neutral-500 dark:text-neutral-400">
                <Wallet className="w-8 h-8 mb-2 opacity-20" />
                <p className="text-sm">No fee records found.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
