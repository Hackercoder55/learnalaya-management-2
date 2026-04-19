import { useState } from 'react';
import { Plus, Search, FileText, Calendar as CalendarIcon, Loader2, ChevronRight, BarChart2 } from 'lucide-react';
import { useHomework, useRecentExams } from '../hooks/useData';
import CreateHomeworkModal from '../components/modals/CreateHomeworkModal';
import HomeworkDetailPanel from '../components/modals/HomeworkDetailPanel';
import AddExamScoreModal from '../components/modals/AddExamScoreModal';

export default function Homework() {
  const [activeTab, setActiveTab] = useState<'homework' | 'exams'>('homework');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isExamModalOpen, setIsExamModalOpen] = useState(false);
  const [selectedHomework, setSelectedHomework] = useState<any | null>(null);
  
  const { data: homework, isLoading: isLoadingHw, isError: isErrorHw } = useHomework();
  const { data: exams, isLoading: isLoadingExams, isError: isErrorExams } = useRecentExams();

  const filteredHomework = homework?.filter(hw => 
    hw.title.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const filteredExams = exams?.filter((ex: any) => 
    ex.exam_name.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="space-y-6">
      <CreateHomeworkModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      <HomeworkDetailPanel homework={selectedHomework} onClose={() => setSelectedHomework(null)} />
      <AddExamScoreModal isOpen={isExamModalOpen} onClose={() => setIsExamModalOpen(false)} />

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">Homework & Exams</h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">Manage assignments, track submissions, and grade exams.</p>
        </div>
        {activeTab === 'homework' ? (
          <button onClick={() => setIsModalOpen(true)} className="flex items-center px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg transition-colors text-sm font-medium">
            <Plus className="w-4 h-4 mr-2" />
            New Assignment
          </button>
        ) : (
          <button onClick={() => setIsExamModalOpen(true)} className="flex items-center px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg transition-colors text-sm font-medium">
            <Plus className="w-4 h-4 mr-2" />
            Add Exam Scores
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-neutral-100 dark:bg-neutral-800/50 rounded-xl w-fit">
        {(['homework', 'exams'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${activeTab === tab
              ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-sm'
              : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 dark:text-neutral-400" />
          <input
            type="text"
            placeholder={`Search ${activeTab}...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg pl-10 pr-4 py-2 text-sm text-neutral-900 dark:text-white placeholder-neutral-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
          />
        </div>
      </div>

      {activeTab === 'homework' && (
        <>
          {isLoadingHw ? (
        <div className="flex justify-center items-center h-64 text-violet-500">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      ) : isErrorHw ? (
        <div className="flex justify-center items-center h-64 text-red-400">
          Failed to load homework assignments.
        </div>
      ) : filteredHomework.length === 0 ? (
        <div className="flex justify-center items-center h-64 text-neutral-500 dark:text-neutral-400">
          No homework assignments found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHomework.map((hw) => {
            const isActive = new Date(hw.due_date) > new Date();
            return (
              <div
                key={hw.id}
                onClick={() => setSelectedHomework(hw)}
                className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 hover:border-violet-500/70 hover:shadow-lg hover:shadow-violet-500/5 transition-all group relative overflow-hidden flex flex-col cursor-pointer"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-violet-500/10 rounded-xl group-hover:bg-violet-500/20 transition-colors">
                    <FileText className="w-6 h-6 text-violet-400" />
                  </div>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border ${isActive ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400 border-neutral-300 dark:border-neutral-700'}`}>
                    {isActive ? 'Active' : 'Closed'}
                  </span>
                </div>

                <div className="flex-1">
                  <h3 className="text-lg font-bold text-neutral-900 dark:text-white mb-1 group-hover:text-violet-400 transition-colors">{hw.title}</h3>
                  <p className="text-sm text-neutral-500 dark:text-neutral-400">{hw.classes?.class_name || 'No Class'}</p>
                  {hw.description && (
                    <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-2 line-clamp-2">{hw.description}</p>
                  )}
                </div>

                <div className="mt-6 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-neutral-500 dark:text-neutral-400 flex items-center">
                      <CalendarIcon className="w-4 h-4 mr-2" /> Due Date
                    </span>
                    <span className="text-neutral-900 dark:text-white font-medium">{new Date(hw.due_date).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
                  <span className="text-xs text-neutral-500 dark:text-neutral-400">
                    {hw.file_url ? '📎 Resource attached' : 'No file attached'}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-violet-400 font-medium group-hover:gap-2 transition-all">
                    View <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
        )}
      </>
      )}

      {activeTab === 'exams' && (
        <>
          {isLoadingExams ? (
            <div className="flex justify-center items-center h-64 text-violet-500"><Loader2 className="w-8 h-8 animate-spin" /></div>
          ) : isErrorExams ? (
            <div className="flex justify-center items-center h-64 text-red-400">Failed to load exams.</div>
          ) : filteredExams.length === 0 ? (
            <div className="flex justify-center items-center h-64 text-neutral-500 dark:text-neutral-400">No exams found.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredExams.map((ex: any, idx: number) => (
                <div key={idx} className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 relative overflow-hidden flex flex-col">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-violet-500/10 rounded-xl">
                      <BarChart2 className="w-6 h-6 text-violet-400" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-neutral-900 dark:text-white mb-1">{ex.exam_name}</h3>
                    <p className="text-sm text-neutral-500 dark:text-neutral-400">{ex.classes?.class_name || 'No Class'}</p>
                  </div>
                  <div className="mt-6 space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-neutral-500 dark:text-neutral-400 flex items-center">
                        <CalendarIcon className="w-4 h-4 mr-2" /> Exam Date
                      </span>
                      <span className="text-neutral-900 dark:text-white font-medium">{new Date(ex.exam_date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-neutral-500 dark:text-neutral-400">Max Score</span>
                      <span className="text-neutral-900 dark:text-white font-medium">{ex.total_score}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
