import { useState, useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';
import { useUpdateStudent, useClasses } from '../../hooks/useData';

interface EditStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: any | null;
}

export default function EditStudentModal({ isOpen, onClose, student }: EditStudentModalProps) {
  const { data: classes } = useClasses();
  const { mutate, isPending, error } = useUpdateStudent();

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

  // Pre-fill form when student prop changes
  useEffect(() => {
    if (student) {
      setFormData({
        first_name: student.first_name || '',
        last_name: student.last_name || '',
        grade_level: student.grade_level?.toString() || '',
        parent_name: student.parent_name || '',
        student_phone: student.student_phone || '',
        parent_phone: student.parent_phone || '',
        monthly_fee: student.monthly_fee || 0,
        is_active: student.is_active ?? true,
      });
      // Pre-tick enrolled classes
      const enrolledIds = student.enrollments?.map((e: any) => e.class_id) || [];
      setSelectedClasses(enrolledIds);
    }
  }, [student]);

  if (!isOpen || !student) return null;

  const toggleClass = (classId: string) => {
    setSelectedClasses(prev =>
      prev.includes(classId) ? prev.filter(id => id !== classId) : [...prev, classId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutate(
      { id: student.id, student: { ...formData, grade_level: formData.grade_level ? parseInt(formData.grade_level) : null }, classIds: selectedClasses },
      { onSuccess: () => onClose() }
    );
  };

  const inputCls = "w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 focus:outline-none";
  const labelCls = "text-sm font-medium text-neutral-600 dark:text-neutral-300";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 flex justify-between items-center bg-neutral-50 dark:bg-neutral-950/50">
          <div>
            <h2 className="text-lg font-bold text-neutral-900 dark:text-white">Edit Student</h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">{student.first_name} {student.last_name}</p>
          </div>
          <button onClick={onClose} className="p-1 text-neutral-400 hover:text-neutral-900 dark:hover:text-white rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="p-3 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg">
              {(error as any).message || 'Failed to update student'}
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

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className={labelCls}>Grade Level</label>
              <select value={formData.grade_level} onChange={e => setFormData({ ...formData, grade_level: e.target.value })} className={inputCls}>
                <option value="">Select grade...</option>
                {[...Array(12)].map((_, i) => (
                  <option key={i + 1} value={i + 1}>Grade {i + 1}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-emerald-500">Monthly Fee (₹)</label>
              <input type="number" value={formData.monthly_fee || ''} onChange={e => setFormData({ ...formData, monthly_fee: parseFloat(e.target.value) || 0 })} className={inputCls} />
            </div>
          </div>

          <div className="space-y-2">
            <label className={labelCls}>Enrolled Classes</label>
            <div className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg p-3 max-h-40 overflow-y-auto space-y-2">
              {!classes?.length ? (
                <p className="text-xs text-neutral-500">No classes available.</p>
              ) : (
                classes.map((cls) => (
                  <label key={cls.id} className="flex items-center gap-3 cursor-pointer p-2 hover:bg-white dark:hover:bg-neutral-800 rounded-lg transition-colors">
                    <input
                      type="checkbox"
                      checked={selectedClasses.includes(cls.id)}
                      onChange={() => toggleClass(cls.id)}
                      className="w-4 h-4 rounded border-neutral-300 dark:border-neutral-700 text-violet-600"
                    />
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-neutral-900 dark:text-white">{cls.class_name}</span>
                      <span className="text-xs text-neutral-500 dark:text-neutral-400">Grade {cls.grade_level} • {cls.subject}</span>
                    </div>
                  </label>
                ))
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className={labelCls}>Parent Name</label>
            <input type="text" value={formData.parent_name} onChange={e => setFormData({ ...formData, parent_name: e.target.value })} className={inputCls} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className={labelCls}>Student Phone</label>
              <input type="text" value={formData.student_phone} onChange={e => setFormData({ ...formData, student_phone: e.target.value })} className={inputCls} />
            </div>
            <div className="space-y-1.5">
              <label className={labelCls}>Parent Phone</label>
              <input type="text" value={formData.parent_phone} onChange={e => setFormData({ ...formData, parent_phone: e.target.value })} className={inputCls} />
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
