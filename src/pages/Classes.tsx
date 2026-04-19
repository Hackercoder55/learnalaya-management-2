import { useState } from 'react';
import { Plus, Search, Users, MapPin, Edit2, Trash2, Loader2, BookOpen, DoorOpen, ChevronRight, UserCheck, Clock } from 'lucide-react';
import { useClasses, useRooms, useAddRoom } from '../hooks/useData';
import CreateClassModal from '../components/modals/CreateClassModal';
import { formatSchedule } from '../components/SchedulePicker';

function AddRoomModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { mutate, isPending } = useAddRoom();
  const [form, setForm] = useState({ room_name: '', capacity: '', floor_or_location: '', notes: '' });

  if (!isOpen) return null;

  const inputCls = "w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 focus:outline-none";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 flex justify-between items-center bg-neutral-50 dark:bg-neutral-950/50">
          <h2 className="text-lg font-bold text-neutral-900 dark:text-white">Add New Room / Space</h2>
          <button onClick={onClose} className="p-1 text-neutral-400 hover:text-neutral-900 dark:hover:text-white rounded-lg transition-colors">✕</button>
        </div>
        <form className="p-5 space-y-4" onSubmit={e => {
          e.preventDefault();
          mutate({ room_name: form.room_name, capacity: form.capacity ? parseInt(form.capacity) : null, floor_or_location: form.floor_or_location || null, notes: form.notes || null }, {
            onSuccess: () => { onClose(); setForm({ room_name: '', capacity: '', floor_or_location: '', notes: '' }); }
          });
        }}>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-neutral-600 dark:text-neutral-300">Room / Space Name <span className="text-red-400">*</span></label>
            <input required type="text" placeholder="e.g., Room 1, Main Hall, Lab A" value={form.room_name} onChange={e => setForm({ ...form, room_name: e.target.value })} className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-neutral-600 dark:text-neutral-300">Capacity</label>
              <input type="number" placeholder="20" value={form.capacity} onChange={e => setForm({ ...form, capacity: e.target.value })} className={inputCls} />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-neutral-600 dark:text-neutral-300">Floor / Location</label>
              <input type="text" placeholder="Ground Floor" value={form.floor_or_location} onChange={e => setForm({ ...form, floor_or_location: e.target.value })} className={inputCls} />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-neutral-600 dark:text-neutral-300">Notes (optional)</label>
            <input type="text" placeholder="e.g., Has projector, AC" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} className={inputCls} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white transition-colors">Cancel</button>
            <button type="submit" disabled={isPending} className="flex items-center px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium disabled:opacity-50 transition-colors">
              {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Add Room
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Classes() {
  const [searchTerm, setSearchTerm] = useState('');
  const [isClassModalOpen, setIsClassModalOpen] = useState(false);
  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'classes' | 'rooms'>('classes');

  const { data: classes, isLoading: classesLoading, isError: classesError } = useClasses();
  const { data: rooms, isLoading: roomsLoading } = useRooms();

  const filteredClasses = classes?.filter(c =>
    c.class_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.teachers as any)?.first_name?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  // Build a map of which room is used by which class
  const occupiedRoomIds = new Set(classes?.filter(c => c.room_id).map(c => c.room_id));

  return (
    <div className="space-y-6">
      <CreateClassModal isOpen={isClassModalOpen} onClose={() => setIsClassModalOpen(false)} />
      <AddRoomModal isOpen={isRoomModalOpen} onClose={() => setIsRoomModalOpen(false)} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">Classes & Spaces</h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">Manage classes, assign rooms, and track occupancy.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setIsRoomModalOpen(true)}
            className="flex items-center px-4 py-2 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors text-sm font-medium"
          >
            <DoorOpen className="w-4 h-4 mr-2" />
            Add Room
          </button>
          <button
            onClick={() => setIsClassModalOpen(true)}
            className="flex items-center px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg transition-colors text-sm font-medium"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Class
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-neutral-100 dark:bg-neutral-800/50 rounded-xl w-fit">
        {(['classes', 'rooms'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${activeTab === tab
              ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-sm'
              : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
            }`}
          >
            {tab === 'classes' ? `Classes (${classes?.length ?? 0})` : `Rooms (${rooms?.length ?? 0})`}
          </button>
        ))}
      </div>

      {/* TAB: CLASSES */}
      {activeTab === 'classes' && (
        <>
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 dark:text-neutral-400" />
            <input
              type="text"
              placeholder="Search classes or teachers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg pl-10 pr-4 py-2 text-sm text-neutral-900 dark:text-white placeholder-neutral-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
            />
          </div>

          {classesLoading ? (
            <div className="flex justify-center items-center h-64 text-violet-500"><Loader2 className="w-8 h-8 animate-spin" /></div>
          ) : classesError ? (
            <div className="flex justify-center items-center h-64 text-red-400">Failed to load classes.</div>
          ) : filteredClasses.length === 0 ? (
            <div className="flex justify-center items-center h-64 text-neutral-500 dark:text-neutral-400">No classes found.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredClasses.map((cls) => {
                const room = (cls as any).rooms;
                return (
                  <div key={cls.id} className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 hover:border-violet-500/50 hover:shadow-lg hover:shadow-violet-500/5 transition-all group relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-violet-500 rounded-l-2xl" />

                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1 min-w-0 pr-2">
                        <h3 className="text-base font-bold text-neutral-900 dark:text-white group-hover:text-violet-400 transition-colors truncate">{cls.class_name}</h3>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5 font-medium">{cls.subject}</p>
                      </div>
                      <div className="flex gap-1 flex-shrink-0">
                        <button className="p-1.5 text-neutral-400 hover:text-violet-400 hover:bg-violet-400/10 rounded-lg transition-colors">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button className="p-1.5 text-neutral-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {/* Teacher */}
                      <div className="flex items-center gap-2.5 text-sm">
                        <div className="w-7 h-7 rounded-lg bg-violet-500/10 flex items-center justify-center flex-shrink-0">
                          <UserCheck className="w-3.5 h-3.5 text-violet-400" />
                        </div>
                        <span className="text-neutral-700 dark:text-neutral-300 truncate">
                          {(cls.teachers as any) ? `${(cls.teachers as any).first_name} ${(cls.teachers as any).last_name}` : <span className="text-neutral-400 italic">No teacher assigned</span>}
                        </span>
                      </div>

                      {/* Room */}
                      <div className="flex items-center gap-2.5 text-sm">
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${room ? 'bg-emerald-500/10' : 'bg-neutral-100 dark:bg-neutral-800'}`}>
                          <MapPin className={`w-3.5 h-3.5 ${room ? 'text-emerald-400' : 'text-neutral-400'}`} />
                        </div>
                        <span className={room ? 'text-neutral-700 dark:text-neutral-300' : 'text-neutral-400 dark:text-neutral-500 italic'}>
                          {room ? (
                            <>
                              <span className="font-medium">{room.room_name}</span>
                              {room.floor_or_location && <span className="text-neutral-500 dark:text-neutral-400 ml-1">· {room.floor_or_location}</span>}
                            </>
                          ) : 'No room assigned'}
                        </span>
                      </div>

                      {/* Schedule */}
                      <div className="flex items-center gap-2.5 text-sm">
                        <div className="w-7 h-7 rounded-lg bg-amber-500/10 flex items-center justify-center flex-shrink-0">
                          <Clock className="w-3.5 h-3.5 text-amber-400" />
                        </div>
                        <span className="text-neutral-500 dark:text-neutral-400 text-xs">
                          {formatSchedule((cls as any).schedule)}
                        </span>
                      </div>

                      {/* Grade */}
                      <div className="flex items-center gap-2.5 text-sm">
                        <div className="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                          <Users className="w-3.5 h-3.5 text-blue-400" />
                        </div>
                        <span className="text-neutral-500 dark:text-neutral-400">Grade {cls.grade_level}</span>
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-neutral-200 dark:border-neutral-800 flex justify-between items-center">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300">
                        Grade {cls.grade_level}
                      </span>
                      <button className="flex items-center text-xs text-violet-400 font-medium hover:gap-2 gap-1 transition-all">
                        View Roster <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* TAB: ROOMS */}
      {activeTab === 'rooms' && (
        <>
          {roomsLoading ? (
            <div className="flex justify-center items-center h-64 text-violet-500"><Loader2 className="w-8 h-8 animate-spin" /></div>
          ) : !rooms?.length ? (
            <div className="flex flex-col justify-center items-center h-64 gap-4 text-neutral-500 dark:text-neutral-400">
              <DoorOpen className="w-12 h-12 opacity-20" />
              <div className="text-center">
                <p className="font-medium text-neutral-700 dark:text-neutral-300">No rooms added yet</p>
                <p className="text-sm mt-1">Click "Add Room" to add your teaching spaces.</p>
              </div>
              <button onClick={() => setIsRoomModalOpen(true)} className="flex items-center px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium transition-colors">
                <Plus className="w-4 h-4 mr-2" /> Add First Room
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {rooms.map((room) => {
                const isOccupied = occupiedRoomIds.has(room.id);
                const classInRoom = classes?.find(c => c.room_id === room.id);
                return (
                  <div key={room.id} className={`bg-white dark:bg-neutral-900 rounded-2xl border-2 p-5 transition-all ${isOccupied ? 'border-amber-400/40' : 'border-emerald-400/40'}`}>
                    {/* Room header */}
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isOccupied ? 'bg-amber-400/10' : 'bg-emerald-400/10'}`}>
                          <DoorOpen className={`w-5 h-5 ${isOccupied ? 'text-amber-400' : 'text-emerald-400'}`} />
                        </div>
                        <div>
                          <h3 className="font-bold text-neutral-900 dark:text-white">{room.room_name}</h3>
                          {room.floor_or_location && (
                            <p className="text-xs text-neutral-500 dark:text-neutral-400">{room.floor_or_location}</p>
                          )}
                        </div>
                      </div>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${isOccupied ? 'bg-amber-400/10 text-amber-400' : 'bg-emerald-400/10 text-emerald-400'}`}>
                        {isOccupied ? 'Occupied' : 'Available'}
                      </span>
                    </div>

                    {/* Room details */}
                    <div className="space-y-2 text-sm">
                      {room.capacity && (
                        <div className="flex items-center gap-2 text-neutral-600 dark:text-neutral-300">
                          <Users className="w-3.5 h-3.5 text-neutral-400" />
                          <span>Capacity: <span className="font-medium">{room.capacity} students</span></span>
                        </div>
                      )}
                      {room.notes && (
                        <p className="text-neutral-500 dark:text-neutral-400 text-xs">{room.notes}</p>
                      )}
                    </div>

                    {/* Class in room */}
                    {isOccupied && classInRoom ? (
                      <div className="mt-4 pt-3 border-t border-neutral-200 dark:border-neutral-800">
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-1.5">Currently scheduled:</p>
                        <div className="flex items-center gap-2">
                          <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                          <span className="text-sm font-medium text-neutral-900 dark:text-white">{classInRoom.class_name}</span>
                        </div>
                        {(classInRoom.teachers as any) && (
                          <div className="flex items-center gap-2 mt-1">
                            <UserCheck className="w-3.5 h-3.5 text-violet-400" />
                            <span className="text-xs text-neutral-500 dark:text-neutral-400">
                              {(classInRoom.teachers as any).first_name} {(classInRoom.teachers as any).last_name}
                            </span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="mt-4 pt-3 border-t border-neutral-200 dark:border-neutral-800">
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 italic">Room is free — no class assigned.</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
