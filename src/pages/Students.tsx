import { useState } from 'react';
import { Plus, Search, MoreVertical, Edit2, Trash2, Loader2, BarChart2 } from 'lucide-react';
import { useStudents } from '../hooks/useData';
import AddStudentModal from '../components/modals/AddStudentModal';
import EditStudentModal from '../components/modals/EditStudentModal';
import StudentReportModal from '../components/modals/StudentReportModal';

export default function Students() {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editStudent, setEditStudent] = useState<any | null>(null);
  const [reportStudent, setReportStudent] = useState<any | null>(null);
  const { data: students, isLoading, isError } = useStudents();

  // Filter students
  const filteredStudents = students?.filter(s => 
    s.first_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.last_name.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="space-y-6">
      <AddStudentModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      <EditStudentModal isOpen={!!editStudent} onClose={() => setEditStudent(null)} student={editStudent} />
      <StudentReportModal isOpen={!!reportStudent} onClose={() => setReportStudent(null)} student={reportStudent} />
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">Students</h1>
          <p className="text-sm text-neutral-400 dark:text-neutral-400 mt-1">Manage student enrollments and parent contact info.</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="flex items-center px-4 py-2 bg-violet-600 hover:bg-violet-700 text-neutral-900 dark:text-white rounded-lg transition-colors text-sm font-medium">
          <Plus className="w-4 h-4 mr-2" />
          Add Student
        </button>
      </div>

      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 flex justify-between items-center bg-white dark:bg-neutral-900/50">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 dark:text-neutral-400" />
            <input
              type="text"
              placeholder="Search students..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg pl-10 pr-4 py-2 text-sm text-neutral-900 dark:text-white placeholder-neutral-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-shadow"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto min-h-[300px]">
          {isLoading ? (
            <div className="flex justify-center items-center h-64 text-violet-500">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
          ) : isError ? (
            <div className="flex justify-center items-center h-64 text-red-400">
              Failed to load students. Make sure the database schema is applied.
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="flex justify-center items-center h-64 text-neutral-500 dark:text-neutral-400">
              No students found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-neutral-400 dark:text-neutral-400 min-w-[800px]">
                <thead className="text-xs uppercase bg-neutral-50 dark:bg-neutral-950/50 text-neutral-500 dark:text-neutral-400 border-b border-neutral-200 dark:border-neutral-800">
                  <tr>
                    <th className="px-6 py-4 font-medium">Name</th>
                    <th className="px-6 py-4 font-medium">Grade Level</th>
                    <th className="px-6 py-4 font-medium">Parent Name</th>
                    <th className="px-6 py-4 font-medium">Contact</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                    <th className="px-6 py-4 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student) => (
                    <tr key={student.id} className="border-b border-neutral-200 dark:border-neutral-800/50 hover:bg-neutral-100 dark:hover:bg-neutral-800/20 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-medium text-neutral-900 dark:text-white">{student.first_name} {student.last_name}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300">
                          {student.grade_level ? `Grade ${student.grade_level}` : 'N/A'}
                        </span>
                      </td>
                      <td className="px-6 py-4">{student.parent_name || 'Not provided'}</td>
                      <td className="px-6 py-4">{student.student_phone || student.parent_phone}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className={`h-2.5 w-2.5 rounded-full mr-2 ${student.is_active ? 'bg-emerald-500' : 'bg-neutral-600'}`}></div>
                          {student.is_active ? 'Active' : 'Inactive'}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => setReportStudent(student)}
                            className="p-1.5 text-neutral-500 dark:text-neutral-400 hover:text-emerald-400 hover:bg-emerald-400/10 rounded-lg transition-colors"
                            title="View report"
                          >
                            <BarChart2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setEditStudent(student)}
                            className="p-1.5 text-neutral-500 dark:text-neutral-400 hover:text-violet-400 hover:bg-violet-400/10 rounded-lg transition-colors"
                            title="Edit student"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button className="p-1.5 text-neutral-500 dark:text-neutral-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <button className="p-1.5 text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors">
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        
        {/* Pagination mock */}
        <div className="p-4 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between text-sm text-neutral-400 dark:text-neutral-400">
          <span>Showing 1 to 3 of 3 entries</span>
          <div className="flex gap-1">
            <button className="px-3 py-1 rounded border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:bg-neutral-800 disabled:opacity-50">Prev</button>
            <button className="px-3 py-1 rounded bg-violet-600/20 text-violet-400 border border-violet-500/20">1</button>
            <button className="px-3 py-1 rounded border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:bg-neutral-800 disabled:opacity-50">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}
