import { useState, useEffect } from 'react';
import { Search, Calendar as CalendarIcon, CheckCircle2, XCircle, Clock, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { useAuth } from '../contexts/AuthContext';
import { useClasses, useAttendance, useSaveAttendance } from '../hooks/useData';

export default function Attendance() {
  const { role } = useAuth();
  const [date, setDate] = useState<Date>(new Date());
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [localAttendance, setLocalAttendance] = useState<any[]>([]);

  const { data: classes } = useClasses();
  
  // Set default class when classes load
  useEffect(() => {
    if (classes && classes.length > 0 && !selectedClassId) {
      setSelectedClassId(classes[0].id);
    }
  }, [classes, selectedClassId]);

  const dateStr = format(date, 'yyyy-MM-dd');
  const { data: attendance, isLoading, isError } = useAttendance(dateStr, selectedClassId);
  const { mutate: saveAttendance, isPending: isSaving } = useSaveAttendance();

  // Sync local attendance when DB attendance loads
  useEffect(() => {
    if (attendance) {
      setLocalAttendance(attendance);
    } else {
      setLocalAttendance([]);
    }
  }, [attendance]);

  const handleStatusToggle = (recordId: string, newStatus: string) => {
    setLocalAttendance(prev => 
      prev.map(record => 
        record.id === recordId ? { ...record, status: newStatus } : record
      )
    );
  };

  const handleSave = () => {
    if (!selectedClassId || localAttendance.length === 0) return;
    
    // Prepare records for upsert (strip joined tables)
    const recordsToSave = localAttendance.map(record => ({
      id: record.id,
      student_id: record.student_id,
      class_id: record.class_id,
      attendance_date: record.attendance_date,
      status: record.status,
      edit_count: (record.edit_count || 0) + 1
    }));
    
    saveAttendance({ records: recordsToSave, date: dateStr, classId: selectedClassId });
  };

  const filteredAttendance = localAttendance.filter(record => 
    record.students?.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    record.students?.last_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">Attendance Tracking</h1>
          <p className="text-sm text-neutral-400 dark:text-neutral-400 mt-1">Mark and monitor daily student attendance.</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center px-4 py-2 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white rounded-lg hover:bg-neutral-100 dark:bg-neutral-800 transition-colors text-sm font-medium">
            <CalendarIcon className="w-4 h-4 mr-2" />
            {format(date, 'MMM dd, yyyy')}
          </button>
          {role !== 'management' && (
            <button 
              onClick={handleSave} 
              disabled={isSaving || localAttendance.length === 0}
              className="flex items-center px-4 py-2 bg-violet-600 hover:bg-violet-700 text-neutral-900 dark:text-white rounded-lg transition-colors text-sm font-medium disabled:opacity-50"
            >
              {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Save Attendance
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <select 
          value={selectedClassId}
          onChange={(e) => setSelectedClassId(e.target.value)}
          className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-violet-500 w-full sm:w-64"
        >
          {classes?.map(cls => (
            <option key={cls.id} value={cls.id}>{cls.class_name}</option>
          ))}
          {!classes || classes.length === 0 && (
            <option value="">No classes available</option>
          )}
        </select>
        
        <div className="relative w-full sm:w-96 flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 dark:text-neutral-400" />
          <input
            type="text"
            placeholder="Search student..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg pl-10 pr-4 py-2 text-sm text-neutral-900 dark:text-white placeholder-neutral-500 focus:outline-none focus:border-violet-500"
          />
        </div>
      </div>

      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto min-h-[300px]">
          {isLoading && selectedClassId ? (
            <div className="flex justify-center items-center h-64 text-violet-500">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
          ) : isError ? (
            <div className="flex justify-center items-center h-64 text-red-400">
              Failed to load attendance.
            </div>
          ) : filteredAttendance.length === 0 ? (
            <div className="flex justify-center items-center h-64 text-neutral-500 dark:text-neutral-400 flex-col">
              <p>No attendance records found for this date.</p>
              {role !== 'management' && (
                <button className="mt-4 px-4 py-2 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-700 text-neutral-900 dark:text-white rounded-lg transition-colors text-sm font-medium border border-neutral-300 dark:border-neutral-700">
                  Initialize Roster
                </button>
              )}
            </div>
          ) : (
            <table className="w-full text-left text-sm text-neutral-400 dark:text-neutral-400">
              <thead className="text-xs uppercase bg-neutral-50 dark:bg-neutral-950/50 text-neutral-500 dark:text-neutral-400 border-b border-neutral-200 dark:border-neutral-800">
                <tr>
                  <th className="px-6 py-4 font-medium">Student Name</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium">Marking Time</th>
                  {role !== 'management' && (
                    <th className="px-6 py-4 text-right font-medium">Quick Actions</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {filteredAttendance.map((record) => (
                  <tr key={record.id} className="border-b border-neutral-200 dark:border-neutral-800/50 hover:bg-neutral-100 dark:hover:bg-neutral-800/20 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-neutral-900 dark:text-white">{record.students?.first_name} {record.students?.last_name}</div>
                    </td>
                    <td className="px-6 py-4">
                      {record.status === 'present' && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          Present
                        </span>
                      )}
                      {record.status === 'absent' && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20">
                          Absent
                        </span>
                      )}
                      {record.status === 'late' && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          Late
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center text-neutral-500 dark:text-neutral-400">
                        <Clock className="w-3 h-3 mr-1" />
                        {new Date(record.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </div>
                    </td>
                    {role !== 'management' && (
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => handleStatusToggle(record.id, 'present')}
                            className={`p-1.5 rounded-lg transition-colors ${record.status === 'present' ? 'bg-emerald-500/20 text-emerald-400' : 'text-neutral-500 dark:text-neutral-400 hover:text-emerald-400 hover:bg-emerald-400/10'}`} 
                            title="Mark Present"
                          >
                            <CheckCircle2 className="w-5 h-5" />
                          </button>
                          <button 
                            onClick={() => handleStatusToggle(record.id, 'absent')}
                            className={`p-1.5 rounded-lg transition-colors ${record.status === 'absent' ? 'bg-red-500/20 text-red-400' : 'text-neutral-500 dark:text-neutral-400 hover:text-red-400 hover:bg-red-400/10'}`} 
                            title="Mark Absent"
                          >
                            <XCircle className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
