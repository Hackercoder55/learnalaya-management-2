import { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { useAddHomework, useClasses } from '../../hooks/useData';

interface CreateHomeworkModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CreateHomeworkModal({ isOpen, onClose }: CreateHomeworkModalProps) {
  const { data: classes } = useClasses();
  const { mutate, isPending, error } = useAddHomework();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    class_id: '',
    due_date: '',
    file_url: '',
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Add content_type since it's required by the schema change we made
    const payload = {
      ...formData,
      content_type: 'homework'
    };

    mutate(payload, {
      onSuccess: async () => {
        onClose();
        setFormData({ title: '', description: '', class_id: '', due_date: '', file_url: '' });
        
        // Trigger the Python Bot for WhatsApp Notifications
        try {
          await fetch('http://localhost:8000/trigger-homework', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ class_id: formData.class_id, title: formData.title, due_date: formData.due_date })
          });
        } catch (err) {
          console.error("Failed to trigger homework notification bot:", err);
        }
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 flex justify-between items-center bg-neutral-50 dark:bg-neutral-950/50">
          <h2 className="text-lg font-bold text-neutral-900 dark:text-white">Create New Assignment</h2>
          <button onClick={onClose} className="p-1 text-neutral-400 dark:text-neutral-400 hover:text-neutral-900 dark:text-white rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg">
              {error.message || 'Failed to create homework'}
            </div>
          )}
          
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-neutral-600 dark:text-neutral-300">Assignment Title</label>
            <input required type="text" placeholder="e.g., Algebra Chapter 1 Practice" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 focus:outline-none" />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-neutral-600 dark:text-neutral-300">Select Class</label>
            <select required value={formData.class_id} onChange={e => setFormData({...formData, class_id: e.target.value})} className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 focus:outline-none">
              <option value="" disabled>Select a class...</option>
              {classes?.map(cls => (
                <option key={cls.id} value={cls.id}>
                  {cls.class_name} (Grade {cls.grade_level})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-neutral-600 dark:text-neutral-300">Description</label>
            <textarea rows={3} placeholder="Complete exercises 1 through 15..." value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 focus:outline-none resize-none"></textarea>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-neutral-600 dark:text-neutral-300">Due Date</label>
            <input required type="date" value={formData.due_date} onChange={e => setFormData({...formData, due_date: e.target.value})} className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 focus:outline-none [color-scheme:dark]" />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-neutral-600 dark:text-neutral-300">Resource Link (Google Drive / PDF)</label>
            <input type="url" placeholder="https://drive.google.com/..." value={formData.file_url} onChange={e => setFormData({...formData, file_url: e.target.value})} className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 focus:outline-none" />
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">Optional. Students will see a button to open this link.</p>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-neutral-200 dark:border-neutral-800 mt-6">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:text-white transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={isPending} className="flex items-center px-4 py-2 bg-violet-600 hover:bg-violet-700 text-neutral-900 dark:text-white rounded-lg transition-colors text-sm font-medium disabled:opacity-50">
              {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Assign Homework
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
