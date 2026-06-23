import { DayRecord, Subject, SUBJECT_COLORS, SUBJECTS } from '../types';
import { Check, RotateCcw, BookOpen } from 'lucide-react';

interface DailyTrackerProps {
  todayRecord: DayRecord;
  onUpdate: (subject: Subject, updates: { completed?: boolean; notes?: string }) => void;
  onReset: () => void;
}

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export function DailyTracker({ todayRecord, onUpdate, onReset }: DailyTrackerProps) {
  const completedCount = todayRecord.subjects.filter(s => s.completed).length;
  const progressPercent = (completedCount / SUBJECTS.length) * 100;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Today's Progress</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">{formatDate(todayRecord.date)}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white dark:bg-gray-800 px-4 py-2 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
            <BookOpen className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {completedCount}/{SUBJECTS.length} completed
            </span>
          </div>
          <button
            onClick={onReset}
            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Daily Progress</span>
          <span className="text-sm font-bold text-gray-900 dark:text-white">{Math.round(progressPercent)}%</span>
        </div>
        <div className="h-3 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-green-500 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Subject Cards */}
      <div className="grid gap-4">
        {todayRecord.subjects.map(subjectProgress => (
          <SubjectCard
            key={subjectProgress.subject}
            subjectProgress={subjectProgress}
            onUpdate={(updates) => onUpdate(subjectProgress.subject, updates)}
          />
        ))}
      </div>
    </div>
  );
}

interface SubjectCardProps {
  subjectProgress: { subject: Subject; completed: boolean; notes: string };
  onUpdate: (updates: { completed?: boolean; notes?: string }) => void;
}

function SubjectCard({ subjectProgress, onUpdate }: SubjectCardProps) {
  const colorClasses = SUBJECT_COLORS[subjectProgress.subject];

  return (
    <div className={`rounded-xl border-2 transition-all duration-300 ${colorClasses} ${
      subjectProgress.completed ? 'opacity-90' : 'opacity-70 hover:opacity-100'
    }`}>
      <div className="p-4 sm:p-5">
        <div className="flex items-start gap-4">
          {/* Checkbox */}
          <button
            onClick={() => onUpdate({ completed: !subjectProgress.completed })}
            className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-200 ${
              subjectProgress.completed
                ? 'bg-white/80 dark:bg-gray-800 shadow-sm'
                : 'bg-white/50 dark:bg-gray-700 hover:bg-white/80 dark:hover:bg-gray-600'
            }`}
            aria-label={subjectProgress.completed ? 'Mark as incomplete' : 'Mark as complete'}
          >
            {subjectProgress.completed ? (
              <Check className="w-6 h-6 text-green-600 dark:text-green-400" strokeWidth={3} />
            ) : (
              <div className="w-6 h-6 border-2 border-current opacity-40 rounded" />
            )}
          </button>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-lg font-bold">{subjectProgress.subject}</h3>
              {subjectProgress.completed && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-white/60 dark:bg-gray-800/60 font-medium">
                  Done
                </span>
              )}
            </div>
            <textarea
              value={subjectProgress.notes}
              onChange={(e) => onUpdate({ notes: e.target.value })}
              placeholder="What did you learn today?"
              className="w-full px-3 py-2 rounded-lg bg-white/80 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 border border-current/20 focus:outline-none focus:ring-2 focus:ring-current/30 resize-none text-sm"
              rows={2}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
