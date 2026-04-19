import { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { useAddTeacher } from '../../hooks/useData';

interface AddTeacherModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AddTeacherModal({ isOpen, onClose }: AddTeacherModalProps) {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    subjects: '',
    is_active: true,
  });

  const { mutate, isPending, error } = useAddTeacher();

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Convert subjects string to array
    const subjectsArray = formData.subjects.split(',').map(s => s.trim()).filter(Boolean);
    
    const payload = {
      ...formData,
      subjects: subjectsArray
    };
    
    mutate(payload, {
      onSuccess: () => {
        onClose();
        setFormData({ first_name: '', last_name: '', email: '', phone: '', subjects: '', is_active: true });
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 flex justify-between items-center bg-neutral-50 dark:bg-neutral-950/50">
          <h2 className="text-lg font-bold text-neutral-900 dark:text-white">Add New Teacher</h2>
          <button onClick={onClose} className="p-1 text-neutral-400 dark:text-neutral-400 hover:text-neutral-900 dark:text-white rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg">
              {error.message || 'Failed to add teacher'}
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

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-neutral-600 dark:text-neutral-300">Email Address</label>
            <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 focus:outline-none" />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-neutral-600 dark:text-neutral-300">Phone Number</label>
            <input required type="text" placeholder="+1234567890" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 focus:outline-none" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-neutral-600 dark:text-neutral-300">Subjects</label>
            <div className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg p-3 max-h-40 overflow-y-auto grid grid-cols-2 gap-2">
              {['Math', 'Physics', 'Chemistry', 'Biology', 'English', 'History', 'Geography', 'Computer Science', 'Commerce'].map((subj) => (
                <label key={subj} className="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-white dark:bg-neutral-900 rounded-lg transition-colors">
                  <input 
                    type="checkbox" 
                    checked={formData.subjects.includes(subj)}
                    onChange={(e) => {
                      const current = formData.subjects.split(',').filter(Boolean);
                      let newSubjects;
                      if (e.target.checked) {
                        newSubjects = [...current, subj];
                      } else {
                        newSubjects = current.filter(s => s !== subj);
                      }
                      setFormData({...formData, subjects: newSubjects.join(',')});
                    }}
                    className="w-4 h-4 rounded border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-violet-600 focus:ring-violet-600 focus:ring-offset-neutral-950" 
                  />
                  <span className="text-sm text-neutral-600 dark:text-neutral-300">{subj}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-neutral-200 dark:border-neutral-800 mt-6">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:text-white transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={isPending} className="flex items-center px-4 py-2 bg-violet-600 hover:bg-violet-700 text-neutral-900 dark:text-white rounded-lg transition-colors text-sm font-medium disabled:opacity-50">
              {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Save Teacher
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
