import { useState } from 'react';
import { DayRecord, Subject, SUBJECT_COLORS } from '../types';
import { Check, X, ChevronDown, ChevronUp, Trash2, Edit3, CheckCheck } from 'lucide-react';

interface HistoryProps {
  records: DayRecord[];
  onUpdate: (date: string, subject: Subject, updates: { completed?: boolean; notes?: string }) => void;
  onDelete: (date: string) => void;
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

const formatShortDate = (dateStr: string) => {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
};

export function History({ records, onUpdate, onDelete }: HistoryProps) {
  const [expandedDate, setExpandedDate] = useState<string | null>(null);
  const [editingDate, setEditingDate] = useState<string | null>(null);

  const sortedRecords = [...records].sort((a, b) => b.date.localeCompare(a.date));
  const recordsWithStudy = sortedRecords.filter(r => r.subjects.some(s => s.completed || s.notes));

  if (recordsWithStudy.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
          <svg className="w-10 h-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No History Yet</h3>
        <p className="text-gray-600 dark:text-gray-400">Start tracking your studies to build your history!</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Study History</h2>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Review your past study sessions</p>
      </div>

      <div className="space-y-3">
        {recordsWithStudy.map(record => {
          const isExpanded = expandedDate === record.date;
          const isEditing = editingDate === record.date;
          const completedSubjects = record.subjects.filter(s => s.completed).length;

          return (
            <div
              key={record.date}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
            >
              {/* Header */}
              <button
                onClick={() => setExpandedDate(isExpanded ? null : record.date)}
                className="w-full px-5 py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                    {formatShortDate(record.date)}
                  </div>
                  <div className="flex items-center gap-1">
                    {record.subjects.map(s => (
                      <span
                        key={s.subject}
                        className={`w-3 h-3 rounded-full ${
                          s.completed ? 'bg-green-500' : 'bg-gray-200 dark:bg-gray-600'
                        }`}
                        title={s.subject}
                      />
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {completedSubjects}/4 subjects
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  )}
                </div>
              </button>

              {/* Expanded Content */}
              {isExpanded && (
                <div className="border-t border-gray-200 dark:border-gray-700 p-5">
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {formatDate(record.date)}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setEditingDate(isEditing ? null : record.date)}
                        className={`flex items-center gap-1 px-3 py-1.5 text-sm rounded-lg transition-colors ${
                          isEditing
                            ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                      >
                        {isEditing ? (
                          <>
                            <CheckCheck className="w-4 h-4" />
                            Done
                          </>
                        ) : (
                          <>
                            <Edit3 className="w-4 h-4" />
                            Edit
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('Delete this record?')) {
                            onDelete(record.date);
                            setExpandedDate(null);
                          }
                        }}
                        className="flex items-center gap-1 px-3 py-1.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {record.subjects.map(sp => (
                      <SubjectRow
                        key={sp.subject}
                        subjectProgress={sp}
                        isEditing={isEditing}
                        onUpdate={(updates) => onUpdate(record.date, sp.subject, updates)}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface SubjectRowProps {
  subjectProgress: { subject: Subject; completed: boolean; notes: string };
  isEditing: boolean;
  onUpdate: (updates: { completed?: boolean; notes?: string }) => void;
}

function SubjectRow({ subjectProgress, isEditing, onUpdate }: SubjectRowProps) {
  const colorClasses = SUBJECT_COLORS[subjectProgress.subject];

  return (
    <div className={`flex items-start gap-3 p-3 rounded-lg ${colorClasses}`}>
      <button
        onClick={() => isEditing && onUpdate({ completed: !subjectProgress.completed })}
        disabled={!isEditing}
        className={`flex-shrink-0 w-6 h-6 rounded flex items-center justify-center transition-all ${
          subjectProgress.completed
            ? 'bg-white/80 dark:bg-gray-800'
            : isEditing
            ? 'bg-white/50 dark:bg-gray-700 hover:bg-white/80 dark:hover:bg-gray-600'
            : 'bg-white/30 dark:bg-gray-700'
        }`}
      >
        {subjectProgress.completed ? (
          <Check className="w-4 h-4 text-green-600 dark:text-green-400" strokeWidth={3} />
        ) : isEditing ? (
          <X className="w-4 h-4 opacity-40" />
        ) : null}
      </button>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm">{subjectProgress.subject}</span>
          {!subjectProgress.completed && !subjectProgress.notes && (
            <span className="text-xs opacity-60">Not studied</span>
          )}
        </div>
        {isEditing ? (
          <textarea
            value={subjectProgress.notes}
            onChange={(e) => onUpdate({ notes: e.target.value })}
            placeholder="Add notes..."
            className="w-full mt-2 px-2 py-1.5 rounded bg-white/80 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 text-sm border border-current/20 focus:outline-none focus:ring-1 focus:ring-current/30 resize-none"
            rows={2}
          />
        ) : subjectProgress.notes ? (
          <p className="mt-1 text-sm opacity-90">{subjectProgress.notes}</p>
        ) : null}
      </div>
    </div>
  );
}
