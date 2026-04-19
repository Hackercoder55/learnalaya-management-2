import { useState, useEffect } from 'react';
import { X, Loader2, Save } from 'lucide-react';
import { useClasses, useAddStudentScores } from '../../hooks/useData';
import { supabase } from '../../lib/supabase';

interface AddExamScoreModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AddExamScoreModal({ isOpen, onClose }: AddExamScoreModalProps) {
  const { data: classes } = useClasses();
  const { mutate: addScores, isPending: isSaving, error: saveError } = useAddStudentScores();

  const [step, setStep] = useState<1 | 2>(1);
  const [classId, setClassId] = useState('');
  const [examName, setExamName] = useState('');
  const [examDate, setExamDate] = useState(new Date().toISOString().split('T')[0]);
  const [totalScore, setTotalScore] = useState('100');

  const [students, setStudents] = useState<any[]>([]);
  const [isLoadingStudents, setIsLoadingStudents] = useState(false);
  const [scores, setScores] = useState<Record<string, string>>({}); // student_id -> score_obtained
  const [remarks, setRemarks] = useState<Record<string, string>>({}); // student_id -> remark

  useEffect(() => {
    if (!isOpen) {
      setStep(1);
      setClassId('');
      setExamName('');
      setScores({});
      setRemarks({});
      setStudents([]);
    }
  }, [isOpen]);

  const fetchStudents = async () => {
    if (!classId) return;
    setIsLoadingStudents(true);
    // Fetch all students enrolled in this class
    const { data } = await supabase
      .from('enrollments')
      .select('student_id, students(id, first_name, last_name)')
      .eq('class_id', classId)
      .eq('status', 'active');
    
    if (data) {
      setStudents(data.map(d => d.students));
      // Initialize empty scores
      const initialScores: Record<string, string> = {};
      data.forEach(d => initialScores[(d as any).students.id] = '');
      setScores(initialScores);
    }
    setIsLoadingStudents(false);
    setStep(2);
  };

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    fetchStudents();
  };

  const handleSave = () => {
    // Filter out empty scores
    const payload = students
      .filter(s => scores[s.id] !== '')
      .map(s => ({
        student_id: s.id,
        class_id: classId,
        exam_name: examName,
        score_obtained: parseFloat(scores[s.id]),
        total_score: parseFloat(totalScore),
        exam_date: examDate,
        remarks: remarks[s.id] || null,
      }));

    if (payload.length === 0) return;

    addScores(payload, {
      onSuccess: () => onClose()
    });
  };

  if (!isOpen) return null;

  const inputCls = "w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-violet-500 focus:outline-none";
  const labelCls = "text-sm font-medium text-neutral-600 dark:text-neutral-300";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 flex justify-between items-center bg-neutral-50 dark:bg-neutral-950/50">
          <h2 className="text-lg font-bold text-neutral-900 dark:text-white">Add Exam Scores</h2>
          <button onClick={onClose} className="p-1.5 text-neutral-400 hover:text-neutral-900 dark:hover:text-white rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {step === 1 ? (
            <form id="exam-details-form" onSubmit={handleNext} className="space-y-4">
              <div className="space-y-1.5">
                <label className={labelCls}>Select Class</label>
                <select required value={classId} onChange={e => setClassId(e.target.value)} className={inputCls}>
                  <option value="">Choose a class...</option>
                  {classes?.map(c => (
                    <option key={c.id} value={c.id}>{c.class_name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className={labelCls}>Exam Name</label>
                <input required type="text" placeholder="e.g., Midterm Exam" value={examName} onChange={e => setExamName(e.target.value)} className={inputCls} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className={labelCls}>Exam Date</label>
                  <input required type="date" value={examDate} onChange={e => setExamDate(e.target.value)} className={inputCls} />
                </div>
                <div className="space-y-1.5">
                  <label className={labelCls}>Total Possible Score</label>
                  <input required type="number" min="1" value={totalScore} onChange={e => setTotalScore(e.target.value)} className={inputCls} />
                </div>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-between items-end mb-2">
                <div>
                  <h3 className="text-base font-bold text-neutral-900 dark:text-white">{examName}</h3>
                  <p className="text-xs text-neutral-500">Max Score: {totalScore} | {students.length} Students</p>
                </div>
                <button onClick={() => setStep(1)} className="text-xs text-violet-500 hover:underline">← Back to Edit Details</button>
              </div>

              {saveError && (
                <div className="p-3 text-sm text-red-400 bg-red-500/10 rounded-lg">{(saveError as any).message || 'Failed to save scores'}</div>
              )}

              {isLoadingStudents ? (
                <div className="flex justify-center p-8"><Loader2 className="w-6 h-6 animate-spin text-violet-500" /></div>
              ) : students.length === 0 ? (
                <p className="text-sm text-neutral-500 text-center p-8">No active students found in this class.</p>
              ) : (
                <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-neutral-50 dark:bg-neutral-950 text-xs uppercase text-neutral-500">
                      <tr>
                        <th className="px-4 py-3 font-medium">Student Name</th>
                        <th className="px-4 py-3 font-medium w-32">Score</th>
                        <th className="px-4 py-3 font-medium">Remarks (Optional)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                      {students.map(student => (
                        <tr key={student.id} className="bg-white dark:bg-neutral-900 hover:bg-neutral-50 dark:hover:bg-neutral-800/50">
                          <td className="px-4 py-3 font-medium text-neutral-900 dark:text-white">
                            {student.first_name} {student.last_name}
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="number"
                              min="0"
                              max={totalScore}
                              step="0.01"
                              placeholder="0"
                              value={scores[student.id]}
                              onChange={e => setScores({ ...scores, [student.id]: e.target.value })}
                              className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-700 rounded p-1.5 text-sm focus:border-violet-500 focus:outline-none"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="text"
                              placeholder="e.g. Excellent"
                              value={remarks[student.id] || ''}
                              onChange={e => setRemarks({ ...remarks, [student.id]: e.target.value })}
                              className="w-full bg-transparent border-none p-1.5 text-sm focus:ring-1 focus:ring-violet-500 rounded"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-neutral-200 dark:border-neutral-800 flex justify-end gap-3 bg-neutral-50 dark:bg-neutral-950/50">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white transition-colors">
            Cancel
          </button>
          {step === 1 ? (
            <button form="exam-details-form" type="submit" className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium transition-colors">
              Next: Enter Scores →
            </button>
          ) : (
            <button 
              onClick={handleSave} 
              disabled={isSaving || students.length === 0} 
              className="flex items-center px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
            >
              {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Save All Scores
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
