import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Send, Users, Loader2, Megaphone } from 'lucide-react';

export default function Announcements() {
  const { role } = useAuth();
  
  const [message, setMessage] = useState('');
  const [targets, setTargets] = useState<string[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [status, setStatus] = useState<{type: 'success' | 'error', text: string} | null>(null);

  const toggleTarget = (target: string) => {
    setTargets(prev => 
      prev.includes(target) 
        ? prev.filter(t => t !== target)
        : [...prev, target]
    );
  };

  const handleSend = async () => {
    if (targets.length === 0) {
      setStatus({ type: 'error', text: 'Please select at least one target audience.'});
      return;
    }
    if (!message.trim()) {
      setStatus({ type: 'error', text: 'Please enter a message to broadcast.'});
      return;
    }

    setIsSending(true);
    setStatus(null);

    try {
      const response = await fetch('http://localhost:8000/broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targets, message })
      });

      if (!response.ok) throw new Error("Failed to send broadcast");

      setStatus({ type: 'success', text: 'Broadcast queued successfully!' });
      setMessage('');
      setTargets([]);
    } catch (err) {
      setStatus({ type: 'error', text: 'Failed to connect to the automation bot.' });
    } finally {
      setIsSending(false);
    }
  };

  if (role !== 'management') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">Announcements</h1>
          <p className="text-sm text-neutral-400 dark:text-neutral-400 mt-1">Important updates from Learnalaya Management.</p>
        </div>
        
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl flex flex-col items-center justify-center p-12 text-center">
          <Megaphone className="w-12 h-12 text-neutral-500 dark:text-neutral-400 mb-4 opacity-50" />
          <h3 className="text-lg font-medium text-neutral-900 dark:text-white mb-2">No Recent Announcements</h3>
          <p className="text-neutral-400 dark:text-neutral-400">When management posts a new update, it will appear here.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">Broadcast Announcements</h1>
        <p className="text-sm text-neutral-400 dark:text-neutral-400 mt-1">Send a WhatsApp message instantly to specific groups.</p>
      </div>

      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6">
        
        {/* Target Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-neutral-600 dark:text-neutral-300 mb-3">
            Select Target Audience
          </label>
          <div className="flex flex-wrap gap-3">
            {['parents', 'teachers', 'students'].map((group) => (
              <button
                key={group}
                onClick={() => toggleTarget(group)}
                className={`flex items-center px-4 py-2 rounded-xl border text-sm font-medium transition-all ${
                  targets.includes(group)
                    ? 'bg-violet-500/20 border-violet-500/50 text-violet-400'
                    : 'bg-neutral-50 dark:bg-neutral-950 border-neutral-200 dark:border-neutral-800 text-neutral-400 dark:text-neutral-400 hover:border-neutral-300 dark:border-neutral-700 hover:text-neutral-600 dark:text-neutral-300'
                }`}
              >
                <Users className="w-4 h-4 mr-2" />
                <span className="capitalize">{group}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Message Input */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-neutral-600 dark:text-neutral-300 mb-2">
            Message Content
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type your announcement here... This will be sent as a WhatsApp message."
            rows={5}
            className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 text-neutral-900 dark:text-white placeholder-neutral-600 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
          />
          <div className="flex justify-end mt-2">
             <span className="text-xs text-neutral-500 dark:text-neutral-400">{message.length} characters</span>
          </div>
        </div>

        {status && (
          <div className={`mb-6 p-4 rounded-xl border text-sm ${
            status.type === 'success' 
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
              : 'bg-red-500/10 border-red-500/20 text-red-400'
          }`}>
            {status.text}
          </div>
        )}

        <div className="flex justify-end">
          <button
            onClick={handleSend}
            disabled={isSending}
            className="flex items-center px-6 py-3 bg-violet-600 hover:bg-violet-700 text-neutral-900 dark:text-white rounded-xl font-medium transition-all shadow-lg shadow-violet-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSending ? (
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            ) : (
              <Send className="w-5 h-5 mr-2" />
            )}
            Send Broadcast
          </button>
        </div>

      </div>
    </div>
  );
}
