import { X, Calendar, FileText, BookOpen, Download, ExternalLink } from 'lucide-react';

interface HomeworkDetailPanelProps {
  homework: any | null;
  onClose: () => void;
}

export default function HomeworkDetailPanel({ homework, onClose }: HomeworkDetailPanelProps) {
  if (!homework) return null;

  const isActive = new Date(homework.due_date) > new Date();
  const dueDate = new Date(homework.due_date).toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Google Drive URL → embed URL
  const getPdfEmbedUrl = (url: string) => {
    if (!url) return null;
    // Handle Google Drive share links: https://drive.google.com/file/d/FILE_ID/view
    const driveMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (driveMatch) {
      return `https://drive.google.com/file/d/${driveMatch[1]}/preview`;
    }
    // Handle Google Docs export links
    if (url.includes('docs.google.com')) {
      return url.replace('/edit', '/preview').replace('/pub', '/preview');
    }
    return null;
  };

  const embedUrl = getPdfEmbedUrl(homework.file_url);

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Slide-over panel */}
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-2xl bg-white dark:bg-neutral-900 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-neutral-200 dark:border-neutral-800 flex items-start justify-between bg-white dark:bg-neutral-950/50">
          <div className="flex items-center gap-3 mr-4">
            <div className="p-2 bg-violet-500/10 rounded-xl flex-shrink-0">
              <FileText className="w-5 h-5 text-violet-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-neutral-900 dark:text-white leading-tight">{homework.title}</h2>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                {homework.classes?.class_name || 'No Class Assigned'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border ${isActive ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400 border-neutral-300 dark:border-neutral-700'}`}>
              {isActive ? 'Active' : 'Closed'}
            </span>
            <button 
              onClick={onClose}
              className="p-1.5 text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">
          {/* Meta info */}
          <div className="p-5 border-b border-neutral-200 dark:border-neutral-800 space-y-4">
            <div className="flex items-center gap-3 text-sm">
              <Calendar className="w-4 h-4 text-violet-400 flex-shrink-0" />
              <div>
                <span className="text-neutral-500 dark:text-neutral-400">Due Date: </span>
                <span className="font-medium text-neutral-900 dark:text-white">{dueDate}</span>
              </div>
            </div>

            {homework.description && (
              <div className="bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4">
                <p className="text-sm font-medium text-neutral-900 dark:text-white mb-1">Instructions</p>
                <p className="text-sm text-neutral-500 dark:text-neutral-400 whitespace-pre-wrap">{homework.description}</p>
              </div>
            )}

            {homework.file_url && (
              <a
                href={homework.file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 underline"
              >
                <ExternalLink className="w-4 h-4" />
                Open in new tab
              </a>
            )}
          </div>

          {/* PDF Preview */}
          {embedUrl ? (
            <div className="flex-1 p-5">
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-3 flex items-center gap-1.5">
                <Download className="w-3.5 h-3.5" />
                Document Preview
              </p>
              <iframe
                src={embedUrl}
                className="w-full rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800"
                style={{ height: '60vh' }}
                allow="autoplay"
                title="Homework Document"
              />
            </div>
          ) : homework.file_url ? (
            <div className="p-5">
              <div className="bg-blue-500/5 border border-blue-500/20 rounded-xl p-6 text-center">
                <Download className="w-10 h-10 text-blue-400 mx-auto mb-3" />
                <p className="text-sm font-medium text-neutral-900 dark:text-white mb-1">External Resource Linked</p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-4">This resource cannot be previewed inline. Click below to open it.</p>
                <a
                  href={homework.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Open Resource
                </a>
              </div>
            </div>
          ) : (
            <div className="p-5">
              <div className="bg-neutral-50 dark:bg-neutral-800/30 border border-neutral-200 dark:border-neutral-800 rounded-xl p-6 text-center">
                <FileText className="w-10 h-10 text-neutral-400 mx-auto mb-3 opacity-30" />
                <p className="text-sm text-neutral-500 dark:text-neutral-400">No file or resource attached to this assignment.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
