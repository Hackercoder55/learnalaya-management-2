import { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { useAddStudent, useClasses } from '../../hooks/useData';

interface AddStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AddStudentModal({ isOpen, onClose }: AddStudentModalProps) {
  const { data: classes } = useClasses();
  
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    grade_level: '',
    parent_name: '',
    student_phone: '',
    parent_phone: '',
    monthly_fee: 0,
    is_active: true,
  });

  const [selectedClasses, setSelectedClasses] = useState<string[]>([]);

  const { mutate, isPending, error } = useAddStudent();

  if (!isOpen) return null;

  const toggleClass = (classId: string) => {
    setSelectedClasses(prev => 
      prev.includes(classId) ? prev.filter(id => id !== classId) : [...prev, classId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutate(
      { student: formData, classIds: selectedClasses }, 
      {
        onSuccess: () => {
          onClose();
          setFormData({ first_name: '', last_name: '', grade_level: '', parent_name: '', student_phone: '', parent_phone: '', monthly_fee: 0, is_active: true });
          setSelectedClasses([]);
        }
      }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 flex justify-between items-center bg-neutral-50 dark:bg-neutral-950/50">
          <h2 className="text-lg font-bold text-neutral-900 dark:text-white">Add New Student</h2>
          <button onClick={onClose} className="p-1 text-neutral-400 dark:text-neutral-400 hover:text-neutral-900 dark:text-white rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="p-3 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg">
              {error.message || 'Failed to add student'}
            </div>
          )}
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-neutral-600 dark:text-neutral-300">First Name</label>
              <input required type="text" value={formData.first_name} onChange={e => setFormData({...formData, first_name: e.target.value})} className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 focus:outline-none" />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-neutral-600 dark:text-neutral-300">Last Name</label>
              <input required type="text" value={formData.last_name} onChange={e => setFormData({...formData, last_name: e.target.value})} className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 focus:outline-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-neutral-600 dark:text-neutral-300">Grade Level</label>
              <select required value={formData.grade_level} onChange={e => setFormData({...formData, grade_level: e.target.value})} className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 focus:outline-none">
                <option value="" disabled>Select a grade...</option>
                {[...Array(12)].map((_, i) => (
                  <option key={i+1} value={i+1}>Grade {i+1}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-emerald-400">Monthly Fee (₹)</label>
              <input required type="number" placeholder="2500" value={(formData as any).monthly_fee || ''} onChange={e => setFormData({...formData, monthly_fee: parseFloat(e.target.value) || 0})} className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 focus:outline-none" />
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-neutral-600 dark:text-neutral-300">Enroll in Classes</label>
            <div className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg p-3 max-h-40 overflow-y-auto space-y-2">
              {classes?.length === 0 ? (
                <p className="text-xs text-neutral-500 dark:text-neutral-400">No classes created yet. Create a class first.</p>
              ) : (
                classes?.map((cls) => (
                  <label key={cls.id} className="flex items-center gap-3 cursor-pointer p-2 hover:bg-white dark:bg-neutral-900 rounded-lg transition-colors">
                    <input 
                      type="checkbox" 
                      checked={selectedClasses.includes(cls.id)}
                      onChange={() => toggleClass(cls.id)}
                      className="w-4 h-4 rounded border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-violet-600 focus:ring-violet-600 focus:ring-offset-neutral-950" 
                    />
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-neutral-900 dark:text-white">{cls.class_name}</span>
                      <span className="text-xs text-neutral-500 dark:text-neutral-400">Grade {cls.grade_level} • {cls.subject} • {(cls.teachers as any)?.first_name}</span>
                    </div>
                  </label>
                ))
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-neutral-600 dark:text-neutral-300">Parent Name</label>
            <input required type="text" value={formData.parent_name} onChange={e => setFormData({...formData, parent_name: e.target.value})} className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 focus:outline-none" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-neutral-600 dark:text-neutral-300">Student Phone</label>
              <input type="text" placeholder="+91..." value={formData.student_phone} onChange={e => setFormData({...formData, student_phone: e.target.value})} className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 focus:outline-none" />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-neutral-600 dark:text-neutral-300">Parent Phone</label>
              <input required type="text" placeholder="+91..." value={formData.parent_phone} onChange={e => setFormData({...formData, parent_phone: e.target.value})} className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 focus:outline-none" />
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-neutral-200 dark:border-neutral-800 mt-6">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:text-white transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={isPending} className="flex items-center px-4 py-2 bg-violet-600 hover:bg-violet-700 text-neutral-900 dark:text-white rounded-lg transition-colors text-sm font-medium disabled:opacity-50">
              {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Save Student
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
