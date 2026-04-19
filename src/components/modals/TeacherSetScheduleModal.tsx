import { useState, useEffect } from 'react';
import { X, Loader2, MapPin } from 'lucide-react';
import { useUpdateClass, useRooms } from '../../hooks/useData';
import SchedulePicker, { type Schedule } from '../SchedulePicker';

interface TeacherSetScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  cls: any | null; // the class object to update
}

const EMPTY_SCHEDULE: Schedule = { days: [], start_time: '16:00', end_time: '17:00' };

export default function TeacherSetScheduleModal({ isOpen, onClose, cls }: TeacherSetScheduleModalProps) {
  const { data: rooms } = useRooms();
  const { mutate, isPending, error } = useUpdateClass();

  const [roomId, setRoomId] = useState('');
  const [schedule, setSchedule] = useState<Schedule>(EMPTY_SCHEDULE);

  useEffect(() => {
    if (cls) {
      setRoomId(cls.room_id || '');
      setSchedule(cls.schedule || EMPTY_SCHEDULE);
    }
  }, [cls]);

  if (!isOpen || !cls) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutate(
      {
        id: cls.id,
        updates: {
          room_id: roomId || null,
          schedule: schedule.days.length > 0 ? schedule : null,
        },
      },
      { onSuccess: () => onClose() }
    );
  };

  const inputCls = "w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 focus:outline-none";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 flex justify-between items-center bg-neutral-50 dark:bg-neutral-950/50">
          <div>
            <h2 className="text-lg font-bold text-neutral-900 dark:text-white">Set Schedule</h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">{cls.class_name}</p>
          </div>
          <button onClick={onClose} className="p-1.5 text-neutral-400 hover:text-neutral-900 dark:hover:text-white rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg">
              {(error as any).message || 'Failed to update schedule'}
            </div>
          )}

          {/* Room selector */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-neutral-600 dark:text-neutral-300 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" /> Select Room
            </label>
            <select value={roomId} onChange={e => setRoomId(e.target.value)} className={inputCls}>
              <option value="">No room</option>
              {rooms?.map(room => (
                <option key={room.id} value={room.id}>
                  {room.room_name}{room.floor_or_location ? ` — ${room.floor_or_location}` : ''}{room.capacity ? ` (Cap: ${room.capacity})` : ''}
                </option>
              ))}
            </select>
            {!rooms?.length && (
              <p className="text-xs text-amber-400">No rooms added yet. Ask management to add rooms.</p>
            )}
          </div>

          {/* Schedule picker */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-neutral-600 dark:text-neutral-300">Weekly Recurring Schedule</label>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Select days + time. This repeats every week automatically.</p>
            <div className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4">
              <SchedulePicker value={schedule} onChange={setSchedule} />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t border-neutral-200 dark:border-neutral-800">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={isPending} className="flex items-center px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium disabled:opacity-50 transition-colors">
              {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Save Schedule
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
