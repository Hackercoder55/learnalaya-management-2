import { useState } from 'react';
import { Plus, Search, Edit2, Trash2, Loader2, CalendarOff, RefreshCw, Trash, BarChart2 } from 'lucide-react';
import { useTeachers, useTeacherLeaves, useDeleteTeacherLeave } from '../hooks/useData';
import AddTeacherModal from '../components/modals/AddTeacherModal';
import EditTeacherModal from '../components/modals/EditTeacherModal';
import AddLeaveModal from '../components/modals/AddLeaveModal';
import TeacherReportModal from '../components/modals/TeacherReportModal';

export default function Teachers() {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editTeacher, setEditTeacher] = useState<any | null>(null);
  const [reportTeacher, setReportTeacher] = useState<any | null>(null);
  const [leaveTeacherId, setLeaveTeacherId] = useState<string | undefined>(undefined);
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'teachers' | 'leaves'>('teachers');

  const { data: teachers, isLoading, isError } = useTeachers();
  const { data: leaves, isLoading: leavesLoading } = useTeacherLeaves();
  const { mutate: deleteLeave } = useDeleteTeacherLeave();

  const filteredTeachers = teachers?.filter(t =>
    t.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.last_name.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const today = new Date().toISOString().split('T')[0];
  const activeLeaves = leaves?.filter(l => l.from_date <= today && l.to_date >= today) || [];
  const upcomingLeaves = leaves?.filter(l => l.from_date > today) || [];

  const openLeaveModal = (teacherId?: string) => {
    setLeaveTeacherId(teacherId);
    setIsLeaveModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <AddTeacherModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      <EditTeacherModal isOpen={!!editTeacher} onClose={() => setEditTeacher(null)} teacher={editTeacher} />
      <AddLeaveModal
        isOpen={isLeaveModalOpen}
        onClose={() => { setIsLeaveModalOpen(false); setLeaveTeacherId(undefined); }}
        teacherId={leaveTeacherId}
      />
      <TeacherReportModal isOpen={!!reportTeacher} onClose={() => setReportTeacher(null)} teacher={reportTeacher} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">Teachers</h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">Manage teacher profiles and leaves.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => openLeaveModal()}
            className="flex items-center px-4 py-2 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors text-sm font-medium"
          >
            <CalendarOff className="w-4 h-4 mr-2" /> Mark Leave
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg transition-colors text-sm font-medium"
          >
            <Plus className="w-4 h-4 mr-2" /> Add Teacher
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-neutral-100 dark:bg-neutral-800/50 rounded-xl w-fit">
        {(['teachers', 'leaves'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${activeTab === tab
              ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-sm'
              : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
            }`}
          >
            {tab === 'teachers' ? `Teachers (${teachers?.length ?? 0})` : (
              <span className="flex items-center gap-1.5">
                Leaves
                {activeLeaves.length > 0 && (
                  <span className="w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center font-bold">{activeLeaves.length}</span>
                )}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* TAB: TEACHERS */}
      {activeTab === 'teachers' && (
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 flex justify-between items-center">
            <div className="relative w-full max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 dark:text-neutral-400" />
              <input
                type="text"
                placeholder="Search teachers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg pl-10 pr-4 py-2 text-sm text-neutral-900 dark:text-white placeholder-neutral-500 focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto min-h-[300px]">
            {isLoading ? (
              <div className="flex justify-center items-center h-64 text-violet-500"><Loader2 className="w-8 h-8 animate-spin" /></div>
            ) : isError ? (
              <div className="flex justify-center items-center h-64 text-red-400">Failed to load teachers.</div>
            ) : filteredTeachers.length === 0 ? (
              <div className="flex justify-center items-center h-64 text-neutral-500 dark:text-neutral-400">No teachers found.</div>
            ) : (
              <table className="w-full text-left text-sm text-neutral-400 dark:text-neutral-400 min-w-[700px]">
                <thead className="text-xs uppercase bg-neutral-50 dark:bg-neutral-950/50 text-neutral-500 dark:text-neutral-400 border-b border-neutral-200 dark:border-neutral-800">
                  <tr>
                    <th className="px-6 py-4 font-medium">Name</th>
                    <th className="px-6 py-4 font-medium">Subjects</th>
                    <th className="px-6 py-4 font-medium">Contact</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                    <th className="px-6 py-4 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTeachers.map((teacher) => {
                    const onLeaveToday = leaves?.some(l =>
                      l.teacher_id === teacher.id &&
                      l.from_date <= today &&
                      l.to_date >= today
                    );
                    return (
                      <tr key={teacher.id} className="border-b border-neutral-200 dark:border-neutral-800/50 hover:bg-neutral-50 dark:hover:bg-neutral-800/20 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className="font-medium text-neutral-900 dark:text-white">{teacher.first_name} {teacher.last_name}</div>
                            {onLeaveToday && (
                              <span className="text-xs bg-red-500/10 text-red-400 border border-red-500/20 px-1.5 py-0.5 rounded-full font-medium">On Leave</span>
                            )}
                          </div>
                          <div className="text-xs text-neutral-500 mt-0.5">{teacher.email}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-wrap gap-1">
                            {teacher.subjects?.length ? (
                              teacher.subjects.map((sub: string, i: number) => (
                                <span key={i} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400">{sub}</span>
                              ))
                            ) : (
                              <span className="text-neutral-500">None assigned</span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">{teacher.phone || 'Not provided'}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className={`h-2.5 w-2.5 rounded-full mr-2 ${teacher.is_active ? 'bg-emerald-500' : 'bg-neutral-600'}`} />
                            {teacher.is_active ? 'Active' : 'Inactive'}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => setReportTeacher(teacher)}
                              className="p-1.5 text-neutral-400 hover:text-emerald-400 hover:bg-emerald-400/10 rounded-lg transition-colors"
                              title="View report"
                            >
                              <BarChart2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => openLeaveModal(teacher.id)}
                              className="p-1.5 text-neutral-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                              title="Mark leave"
                            >
                              <CalendarOff className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setEditTeacher(teacher)}
                              className="p-1.5 text-neutral-400 hover:text-violet-400 hover:bg-violet-400/10 rounded-lg transition-colors"
                              title="Edit teacher"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button className="p-1.5 text-neutral-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* TAB: LEAVES */}
      {activeTab === 'leaves' && (
        <div className="space-y-4">
          {leavesLoading ? (
            <div className="flex justify-center items-center h-40 text-violet-500"><Loader2 className="w-8 h-8 animate-spin" /></div>
          ) : !leaves?.length ? (
            <div className="flex flex-col items-center justify-center h-40 gap-3 text-neutral-400">
              <CalendarOff className="w-10 h-10 opacity-20" />
              <p className="text-sm">No leaves recorded yet.</p>
            </div>
          ) : (
            <>
              {activeLeaves.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-red-400 mb-2 flex items-center gap-1.5"><span className="w-2 h-2 bg-red-400 rounded-full" />Active Leaves Today</h3>
                  <div className="space-y-2">
                    {activeLeaves.map(leave => <LeaveRow key={leave.id} leave={leave} onDelete={() => deleteLeave(leave.id)} />)}
                  </div>
                </div>
              )}
              {upcomingLeaves.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-amber-400 mb-2 flex items-center gap-1.5"><span className="w-2 h-2 bg-amber-400 rounded-full" />Upcoming Leaves</h3>
                  <div className="space-y-2">
                    {upcomingLeaves.map(leave => <LeaveRow key={leave.id} leave={leave} onDelete={() => deleteLeave(leave.id)} />)}
                  </div>
                </div>
              )}
              {leaves.filter(l => l.to_date < today).length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-neutral-500 mb-2">Past Leaves</h3>
                  <div className="space-y-2 opacity-60">
                    {leaves.filter(l => l.to_date < today).map(leave => <LeaveRow key={leave.id} leave={leave} onDelete={() => deleteLeave(leave.id)} />)}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

function LeaveRow({ leave, onDelete }: { leave: any; onDelete: () => void }) {
  const isSubstitute = leave.leave_type === 'substitute';
  return (
    <div className={`flex items-center justify-between p-4 rounded-xl border ${isSubstitute ? 'border-violet-500/30 bg-violet-500/5' : 'border-red-400/30 bg-red-400/5'}`}>
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg ${isSubstitute ? 'bg-violet-500/10' : 'bg-red-400/10'}`}>
          {isSubstitute ? <RefreshCw className="w-4 h-4 text-violet-400" /> : <CalendarOff className="w-4 h-4 text-red-400" />}
        </div>
        <div>
          <p className="text-sm font-semibold text-neutral-900 dark:text-white">
            {leave.teachers?.first_name} {leave.teachers?.last_name}
            {leave.classes && <span className="text-neutral-500 font-normal"> — {leave.classes.class_name}</span>}
            {!leave.class_id && <span className="text-neutral-500 font-normal"> — All classes</span>}
          </p>
          <div className="flex items-center gap-3 text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            <span>{leave.from_date === leave.to_date ? leave.from_date : `${leave.from_date} → ${leave.to_date}`}</span>
            {leave.reason && <span>· {leave.reason}</span>}
            {isSubstitute && leave.substitute && (
              <span className="text-violet-400">· Sub: {leave.substitute.first_name} {leave.substitute.last_name}</span>
            )}
          </div>
        </div>
      </div>
      <button onClick={onDelete} className="p-1.5 text-neutral-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors ml-4 flex-shrink-0">
        <Trash className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
