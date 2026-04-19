import { useState } from 'react';
import { X, Loader2, CalendarOff, RefreshCw } from 'lucide-react';
import { useAddTeacherLeave, useTeachers, useClasses } from '../../hooks/useData';

interface AddLeaveModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Pre-fill teacher (when opened from teacher dashboard) */
  teacherId?: string;
}

export default function AddLeaveModal({ isOpen, onClose, teacherId }: AddLeaveModalProps) {
  const { data: teachers } = useTeachers();
  const { data: classes } = useClasses();
  const { mutate, isPending, error } = useAddTeacherLeave();

  const today = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState({
    teacher_id: teacherId || '',
    leave_type: 'off' as 'off' | 'substitute',
    from_date: today,
    to_date: today,
    class_id: '',   // '' = all classes
    reason: '',
    substitute_teacher_id: '',
  });

  if (!isOpen) return null;

  // For substitute: only allow selecting different teacher
  const substituteOptions = teachers?.filter(t => t.id !== form.teacher_id);
  // Classes for selected teacher
  const teacherClasses = classes?.filter(c => c.teacher_id === form.teacher_id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutate({
      teacher_id: form.teacher_id,
      leave_type: form.leave_type,
      from_date: form.from_date,
      to_date: form.to_date,
      class_id: form.class_id || null,
      reason: form.reason || null,
      substitute_teacher_id: form.leave_type === 'substitute' ? form.substitute_teacher_id || null : null,
    }, {
      onSuccess: () => {
        onClose();
        setForm({ teacher_id: teacherId || '', leave_type: 'off', from_date: today, to_date: today, class_id: '', reason: '', substitute_teacher_id: '' });
      }
    });
  };

  const inputCls = "w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 focus:outline-none";
  const labelCls = "text-sm font-medium text-neutral-600 dark:text-neutral-300";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 flex justify-between items-center bg-neutral-50 dark:bg-neutral-950/50">
          <h2 className="text-lg font-bold text-neutral-900 dark:text-white">Mark Teacher Leave</h2>
          <button onClick={onClose} className="p-1.5 text-neutral-400 hover:text-neutral-900 dark:hover:text-white rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[85vh] overflow-y-auto">
          {error && (
            <div className="p-3 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg">
              {(error as any).message || 'Failed to save leave'}
            </div>
          )}

          {/* Leave type toggle */}
          <div className="space-y-1.5">
            <label className={labelCls}>Leave Type</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setForm({ ...form, leave_type: 'off' })}
                className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${form.leave_type === 'off' ? 'border-red-400 bg-red-400/10 text-red-400' : 'border-neutral-200 dark:border-neutral-800 text-neutral-500 dark:text-neutral-400 hover:border-neutral-400'}`}
              >
                <CalendarOff className="w-4 h-4" /> Off / Absent
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, leave_type: 'substitute' })}
                className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${form.leave_type === 'substitute' ? 'border-violet-500 bg-violet-500/10 text-violet-400' : 'border-neutral-200 dark:border-neutral-800 text-neutral-500 dark:text-neutral-400 hover:border-neutral-400'}`}
              >
                <RefreshCw className="w-4 h-4" /> Substitute
              </button>
            </div>
          </div>

          {/* Teacher */}
          {!teacherId && (
            <div className="space-y-1.5">
              <label className={labelCls}>Teacher</label>
              <select required value={form.teacher_id} onChange={e => setForm({ ...form, teacher_id: e.target.value, class_id: '' })} className={inputCls}>
                <option value="">Select teacher...</option>
                {teachers?.map(t => (
                  <option key={t.id} value={t.id}>{t.first_name} {t.last_name}</option>
                ))}
              </select>
            </div>
          )}

          {/* Scope: All classes or specific class */}
          <div className="space-y-1.5">
            <label className={labelCls}>Applies to</label>
            <select value={form.class_id} onChange={e => setForm({ ...form, class_id: e.target.value })} className={inputCls}>
              <option value="">All classes of this teacher</option>
              {teacherClasses?.map(cls => (
                <option key={cls.id} value={cls.id}>{cls.class_name}</option>
              ))}
            </select>
            {form.teacher_id && !teacherClasses?.length && (
              <p className="text-xs text-neutral-400">No classes assigned to this teacher yet.</p>
            )}
          </div>

          {/* Date range */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className={labelCls}>From Date</label>
              <input type="date" required value={form.from_date} onChange={e => setForm({ ...form, from_date: e.target.value })} className={inputCls} />
            </div>
            <div className="space-y-1.5">
              <label className={labelCls}>To Date</label>
              <input type="date" required value={form.to_date} min={form.from_date} onChange={e => setForm({ ...form, to_date: e.target.value })} className={inputCls} />
            </div>
          </div>

          {/* Substitute teacher (only if substitute mode) */}
          {form.leave_type === 'substitute' && (
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-violet-400">Assign Substitute Teacher</label>
              <select value={form.substitute_teacher_id} onChange={e => setForm({ ...form, substitute_teacher_id: e.target.value })} className={inputCls}>
                <option value="">Select substitute...</option>
                {substituteOptions?.map(t => (
                  <option key={t.id} value={t.id}>{t.first_name} {t.last_name}</option>
                ))}
              </select>
            </div>
          )}

          {/* Reason */}
          <div className="space-y-1.5">
            <label className={labelCls}>Reason (optional)</label>
            <input type="text" placeholder="e.g., Sick, Personal, Festival" value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} className={inputCls} />
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t border-neutral-200 dark:border-neutral-800">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={isPending || !form.teacher_id} className="flex items-center px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium disabled:opacity-50 transition-colors">
              {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Save Leave
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
