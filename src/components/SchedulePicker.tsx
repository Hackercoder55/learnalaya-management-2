// Reusable weekly schedule picker
// schedule = { days: string[], start_time: string, end_time: string }

const DAYS = [
  { key: 'mon', label: 'M', full: 'Monday' },
  { key: 'tue', label: 'T', full: 'Tuesday' },
  { key: 'wed', label: 'W', full: 'Wednesday' },
  { key: 'thu', label: 'Th', full: 'Thursday' },
  { key: 'fri', label: 'F', full: 'Friday' },
  { key: 'sat', label: 'Sa', full: 'Saturday' },
  { key: 'sun', label: 'Su', full: 'Sunday' },
];

interface Schedule {
  days: string[];
  start_time: string;
  end_time: string;
}

interface SchedulePickerProps {
  value: Schedule;
  onChange: (s: Schedule) => void;
}

export { DAYS };
export type { Schedule };

export default function SchedulePicker({ value, onChange }: SchedulePickerProps) {
  const toggleDay = (day: string) => {
    const days = value.days.includes(day)
      ? value.days.filter(d => d !== day)
      : [...value.days, day];
    onChange({ ...value, days });
  };

  return (
    <div className="space-y-3">
      {/* Day selector */}
      <div>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-2">Repeat on days</p>
        <div className="flex gap-1.5 flex-wrap">
          {DAYS.map(d => (
            <button
              key={d.key}
              type="button"
              title={d.full}
              onClick={() => toggleDay(d.key)}
              className={`w-9 h-9 rounded-lg text-xs font-semibold transition-all ${
                value.days.includes(d.key)
                  ? 'bg-violet-600 text-white shadow-sm shadow-violet-500/30'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Time picker */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Start time</p>
          <input
            type="time"
            value={value.start_time}
            onChange={e => onChange({ ...value, start_time: e.target.value })}
            className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 focus:outline-none"
          />
        </div>
        <div className="space-y-1">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">End time</p>
          <input
            type="time"
            value={value.end_time}
            onChange={e => onChange({ ...value, end_time: e.target.value })}
            className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Preview */}
      {value.days.length > 0 && value.start_time && value.end_time && (
        <p className="text-xs text-violet-400 bg-violet-500/10 border border-violet-500/20 rounded-lg px-3 py-2">
          🔁 Repeats every{' '}
          <span className="font-semibold">
            {value.days.map(d => DAYS.find(x => x.key === d)?.full).join(', ')}
          </span>{' '}
          from{' '}
          <span className="font-semibold">{formatTime(value.start_time)}</span>
          {' '}to{' '}
          <span className="font-semibold">{formatTime(value.end_time)}</span>
        </p>
      )}
    </div>
  );
}

export function formatTime(t: string) {
  if (!t) return '';
  const [h, m] = t.split(':');
  const hr = parseInt(h);
  const ampm = hr >= 12 ? 'PM' : 'AM';
  const hr12 = hr % 12 || 12;
  return `${hr12}:${m} ${ampm}`;
}

export function formatSchedule(schedule: Schedule | null | undefined): string {
  if (!schedule || !schedule.days?.length) return 'No schedule set';
  const dayLabels = schedule.days.map(d => DAYS.find(x => x.key === d)?.label || d).join(' ');
  return `${dayLabels}  ${formatTime(schedule.start_time)} – ${formatTime(schedule.end_time)}`;
}
