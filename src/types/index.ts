export type Subject = 'DBMS' | 'CN' | 'OS' | 'DSA';

export interface SubjectProgress {
  subject: Subject;
  completed: boolean;
  notes: string;
}

export interface DayRecord {
  date: string;
  subjects: SubjectProgress[];
  createdAt: string;
  updatedAt: string;
}

export interface StudyStats {
  totalDaysStudied: number;
  dbmsDays: number;
  cnDays: number;
  osDays: number;
  dsaDays: number;
  currentStreak: number;
  longestStreak: number;
}

export const SUBJECTS: Subject[] = ['DBMS', 'CN', 'OS', 'DSA'];

export const SUBJECT_COLORS: Record<Subject, string> = {
  DBMS: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700',
  CN: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700',
  OS: 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-700',
  DSA: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-700',
};

export const SUBJECT_ICONS: Record<Subject, string> = {
  DBMS: '🗄️',
  CN: '🌐',
  OS: '⚙️',
  DSA: '🧮',
};
