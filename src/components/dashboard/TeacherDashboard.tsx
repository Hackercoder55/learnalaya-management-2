import { useState } from 'react';
import { Users, BookOpen, MapPin, Loader2, DoorOpen, CalendarDays, Clock, Settings2, CalendarOff } from 'lucide-react';
import { useClasses, useStudents, useTeachers } from '../../hooks/useData';
import { useAuth } from '../../contexts/AuthContext';
import TeacherSetScheduleModal from '../modals/TeacherSetScheduleModal';
import AddLeaveModal from '../modals/AddLeaveModal';
import { formatSchedule, formatTime, DAYS } from '../SchedulePicker';

// Get today's key e.g. 'mon', 'tue', etc.
const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const todayKey = DAY_KEYS[new Date().getDay()];
const todayFull = DAYS.find(d => d.key === todayKey)?.full || '';

export default function TeacherDashboard() {
  const { user } = useAuth();
  const { data: classes, isLoading: isLoadingClasses } = useClasses();
  const { data: students, isLoading: isLoadingStudents } = useStudents();
  const { data: allTeachers } = useTeachers();
  const [scheduleClass, setScheduleClass] = useState<any | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);

  // Find this teacher's ID by matching auth email
  const myTeacher = allTeachers?.find(t => t.email === user?.email);
  const myTeacherId = myTeacher?.id;

  const isLoading = isLoadingClasses || isLoadingStudents;

  const myClassesCount = classes?.length || 0;
  const myStudentsCount = students?.length || 0;

  // Filter to today's classes based on recurring schedule
  const todayClasses = classes?.filter(cls => {
    const s = (cls as any).schedule;
    if (!s || !s.days) return false;
    return s.days.includes(todayKey);
  }) || [];

  const displayClasses = showAll ? (classes || []) : todayClasses;

  const stats = [
    { name: 'My Classes', value: myClassesCount.toString(), icon: BookOpen, color: 'text-violet-400', bg: 'bg-violet-500/10' },
    { name: 'Total Students', value: myStudentsCount.toString(), icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { name: "Today's Classes", value: todayClasses.length.toString(), icon: CalendarDays, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Modals */}
      <TeacherSetScheduleModal
        isOpen={!!scheduleClass}
        onClose={() => setScheduleClass(null)}
        cls={scheduleClass}
      />
      <AddLeaveModal
        isOpen={isLeaveModalOpen}
        onClose={() => setIsLeaveModalOpen(false)}
        teacherId={myTeacherId}
      />

      {/* Quick actions bar */}
      <div className="flex justify-end">
        <button
          onClick={() => setIsLeaveModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 border border-red-400/40 text-red-400 hover:bg-red-400/10 rounded-xl text-sm font-medium transition-colors"
        >
          <CalendarOff className="w-4 h-4" />
          Mark My Leave
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 rounded-2xl relative overflow-hidden group">
              <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity ${stat.bg.replace('10', '5')}`} />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">{stat.name}</p>
                  <p className="text-3xl font-bold text-neutral-900 dark:text-white mt-2">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-xl ${stat.bg}`}>
                  <Icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* My Schedule */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">
                {showAll ? 'All My Classes' : `Today's Classes`}
              </h3>
              {!showAll && (
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">{todayFull}</p>
              )}
            </div>
            <button
              onClick={() => setShowAll(v => !v)}
              className="text-xs text-violet-400 hover:text-violet-300 underline underline-offset-2"
            >
              {showAll ? 'Show today only' : 'View all classes'}
            </button>
          </div>

          {myClassesCount === 0 ? (
            <p className="text-sm text-neutral-400 dark:text-neutral-400">No classes assigned yet.</p>
          ) : displayClasses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <CalendarDays className="w-10 h-10 text-neutral-300 dark:text-neutral-700 mb-2" />
              <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">No classes today</p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                You have no classes scheduled for {todayFull}.
              </p>
              <button onClick={() => setShowAll(true)} className="mt-3 text-xs text-violet-400 underline">View all classes →</button>
            </div>
          ) : (
            <ul className="space-y-3">
              {displayClasses.map(cls => {
                const room = (cls as any).rooms;
                const schedule = (cls as any).schedule;
                return (
                  <li key={cls.id} className="flex items-start justify-between p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-neutral-900 dark:text-white text-sm truncate">{cls.class_name}</p>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">{cls.subject} · Grade {cls.grade_level}</p>
                      {schedule?.start_time && (
                        <p className="text-xs text-amber-400 mt-1 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatTime(schedule.start_time)} – {formatTime(schedule.end_time)}
                        </p>
                      )}
                      {room ? (
                        <p className="text-xs text-emerald-400 mt-0.5 flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {room.room_name}{room.floor_or_location ? ` · ${room.floor_or_location}` : ''}
                        </p>
                      ) : (
                        <p className="text-xs text-neutral-400 mt-0.5 flex items-center gap-1">
                          <DoorOpen className="w-3 h-3" /> No room assigned
                        </p>
                      )}
                    </div>
                    {/* Teacher can set/change their own schedule */}
                    <button
                      onClick={() => setScheduleClass(cls)}
                      className="flex-shrink-0 p-1.5 text-neutral-400 hover:text-violet-400 hover:bg-violet-500/10 rounded-lg transition-colors"
                      title="Set schedule & room"
                    >
                      <Settings2 className="w-4 h-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Full weekly timetable preview */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mb-4">Weekly Timetable</h3>
          {myClassesCount === 0 ? (
            <p className="text-sm text-neutral-400 dark:text-neutral-400">No classes to display.</p>
          ) : (
            <div className="space-y-2">
              {DAYS.map(day => {
                const dayClasses = classes?.filter(cls => {
                  const s = (cls as any).schedule;
                  return s?.days?.includes(day.key);
                }) || [];
                return (
                  <div key={day.key} className={`rounded-xl p-3 border ${day.key === todayKey ? 'border-violet-500/50 bg-violet-500/5' : 'border-neutral-200 dark:border-neutral-800'}`}>
                    <div className="flex items-start gap-3">
                      <div className={`text-xs font-bold w-8 text-center pt-0.5 flex-shrink-0 ${day.key === todayKey ? 'text-violet-400' : 'text-neutral-500 dark:text-neutral-400'}`}>
                        {day.label}
                      </div>
                      {dayClasses.length === 0 ? (
                        <p className="text-xs text-neutral-400 dark:text-neutral-500 italic">Free</p>
                      ) : (
                        <div className="flex flex-col gap-1.5 flex-1">
                          {dayClasses.map(cls => {
                            const s = (cls as any).schedule;
                            const room = (cls as any).rooms;
                            return (
                              <div key={cls.id} className="flex items-center gap-2 flex-wrap">
                                <span className="text-xs font-medium text-neutral-900 dark:text-white">{cls.class_name}</span>
                                {s?.start_time && (
                                  <span className="text-xs text-amber-400">{formatTime(s.start_time)}–{formatTime(s.end_time)}</span>
                                )}
                                {room && (
                                  <span className="text-xs text-emerald-400 flex items-center gap-0.5">
                                    <MapPin className="w-2.5 h-2.5" />{room.room_name}
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
