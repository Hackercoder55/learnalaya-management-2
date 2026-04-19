import { useState, useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';
import { useUpdateTeacher } from '../../hooks/useData';

const ALL_SUBJECTS = ['Math', 'Physics', 'Chemistry', 'Biology', 'English', 'History', 'Geography', 'Computer Science', 'Commerce', 'Hindi', 'Sanskrit', 'Economics'];

interface EditTeacherModalProps {
  isOpen: boolean;
  onClose: () => void;
  teacher: any | null;
}

export default function EditTeacherModal({ isOpen, onClose, teacher }: EditTeacherModalProps) {
  const { mutate, isPending, error } = useUpdateTeacher();

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    is_active: true,
  });
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);

  useEffect(() => {
    if (teacher) {
      setFormData({
        first_name: teacher.first_name || '',
        last_name: teacher.last_name || '',
        email: teacher.email || '',
        phone: teacher.phone || '',
        is_active: teacher.is_active ?? true,
      });
      setSelectedSubjects(teacher.subjects || []);
    }
  }, [teacher]);

  if (!isOpen || !teacher) return null;

  const toggleSubject = (subj: string) => {
    setSelectedSubjects(prev =>
      prev.includes(subj) ? prev.filter(s => s !== subj) : [...prev, subj]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutate(
      { id: teacher.id, teacher: { ...formData, subjects: selectedSubjects } },
      { onSuccess: () => onClose() }
    );
  };

  const inputCls = "w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 focus:outline-none";
  const labelCls = "text-sm font-medium text-neutral-600 dark:text-neutral-300";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 flex justify-between items-center bg-neutral-50 dark:bg-neutral-950/50">
          <div>
            <h2 className="text-lg font-bold text-neutral-900 dark:text-white">Edit Teacher</h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">{teacher.first_name} {teacher.last_name}</p>
          </div>
          <button onClick={onClose} className="p-1 text-neutral-400 hover:text-neutral-900 dark:hover:text-white rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="p-3 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg">
              {(error as any).message || 'Failed to update teacher'}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className={labelCls}>First Name</label>
              <input required type="text" value={formData.first_name} onChange={e => setFormData({ ...formData, first_name: e.target.value })} className={inputCls} />
            </div>
            <div className="space-y-1.5">
              <label className={labelCls}>Last Name</label>
              <input required type="text" value={formData.last_name} onChange={e => setFormData({ ...formData, last_name: e.target.value })} className={inputCls} />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className={labelCls}>Email Address</label>
            <input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} className={inputCls} />
          </div>

          <div className="space-y-1.5">
            <label className={labelCls}>Phone Number</label>
            <input type="text" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} className={inputCls} />
          </div>

          <div className="space-y-2">
            <label className={labelCls}>Subjects</label>
            <div className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg p-3 max-h-44 overflow-y-auto grid grid-cols-2 gap-2">
              {ALL_SUBJECTS.map((subj) => (
                <label key={subj} className="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-white dark:hover:bg-neutral-800 rounded-lg transition-colors">
                  <input
                    type="checkbox"
                    checked={selectedSubjects.includes(subj)}
                    onChange={() => toggleSubject(subj)}
                    className="w-4 h-4 rounded border-neutral-300 dark:border-neutral-700 text-violet-600"
                  />
                  <span className="text-sm text-neutral-600 dark:text-neutral-300">{subj}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className={labelCls}>Status</label>
            <select value={formData.is_active ? 'active' : 'inactive'} onChange={e => setFormData({ ...formData, is_active: e.target.value === 'active' })} className={inputCls}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-neutral-200 dark:border-neutral-800 mt-6">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={isPending} className="flex items-center px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg transition-colors text-sm font-medium disabled:opacity-50">
              {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
