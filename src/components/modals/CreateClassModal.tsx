import { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { useAddClass, useTeachers, useRooms } from '../../hooks/useData';
import SchedulePicker, { type Schedule } from '../SchedulePicker';

interface CreateClassModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const EMPTY_SCHEDULE: Schedule = { days: [], start_time: '16:00', end_time: '17:00' };

export default function CreateClassModal({ isOpen, onClose }: CreateClassModalProps) {
  const [formData, setFormData] = useState({
    class_name: '',
    subject: '',
    grade_level: '',
    teacher_id: '',
    room_id: '',
  });
  const [schedule, setSchedule] = useState<Schedule>(EMPTY_SCHEDULE);

  const { data: teachers } = useTeachers();
  const { data: rooms } = useRooms();
  const { mutate, isPending, error } = useAddClass();

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...formData,
      grade_level: formData.grade_level ? parseInt(formData.grade_level) : null,
      teacher_id: formData.teacher_id || null,
      room_id: formData.room_id || null,
      schedule: schedule.days.length > 0 ? schedule : null,
    };
    mutate(payload, {
      onSuccess: () => {
        onClose();
        setFormData({ class_name: '', subject: '', grade_level: '', teacher_id: '', room_id: '' });
        setSchedule(EMPTY_SCHEDULE);
      }
    });
  };

  const inputCls = "w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 focus:outline-none";
  const labelCls = "text-sm font-medium text-neutral-600 dark:text-neutral-300";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 flex justify-between items-center bg-neutral-50 dark:bg-neutral-950/50">
          <h2 className="text-lg font-bold text-neutral-900 dark:text-white">Create New Class</h2>
          <button onClick={onClose} className="p-1 text-neutral-400 hover:text-neutral-900 dark:hover:text-white rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[85vh] overflow-y-auto">
          {error && (
            <div className="p-3 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg">
              {error.message || 'Failed to create class'}
            </div>
          )}

          <div className="space-y-1.5">
            <label className={labelCls}>Class Name</label>
            <input required type="text" placeholder="e.g., Grade 10 Physics Morning" value={formData.class_name} onChange={e => setFormData({ ...formData, class_name: e.target.value })} className={inputCls} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className={labelCls}>Subject</label>
              <input required type="text" placeholder="Physics" value={formData.subject} onChange={e => setFormData({ ...formData, subject: e.target.value })} className={inputCls} />
            </div>
            <div className="space-y-1.5">
              <label className={labelCls}>Grade Level</label>
              <select value={formData.grade_level} onChange={e => setFormData({ ...formData, grade_level: e.target.value })} className={inputCls}>
                <option value="">Select grade...</option>
                {[...Array(12)].map((_, i) => (
                  <option key={i + 1} value={i + 1}>Grade {i + 1}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className={labelCls}>Assign Teacher</label>
            <select value={formData.teacher_id} onChange={e => setFormData({ ...formData, teacher_id: e.target.value })} className={inputCls}>
              <option value="">Select a teacher...</option>
              {teachers?.map(teacher => (
                <option key={teacher.id} value={teacher.id}>
                  {teacher.first_name} {teacher.last_name} — {teacher.subjects?.join(', ')}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className={labelCls}>Assign Room / Space</label>
            <select value={formData.room_id} onChange={e => setFormData({ ...formData, room_id: e.target.value })} className={inputCls}>
              <option value="">No room assigned</option>
              {rooms?.map(room => (
                <option key={room.id} value={room.id}>
                  {room.room_name}{room.floor_or_location ? ` — ${room.floor_or_location}` : ''}{room.capacity ? ` (Cap: ${room.capacity})` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Weekly Recurring Schedule */}
          <div className="space-y-2 pt-2">
            <label className={labelCls}>Weekly Schedule (Recurring)</label>
            <div className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4">
              <SchedulePicker value={schedule} onChange={setSchedule} />
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-neutral-200 dark:border-neutral-800 mt-6">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={isPending} className="flex items-center px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg transition-colors text-sm font-medium disabled:opacity-50">
              {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Create Class
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
