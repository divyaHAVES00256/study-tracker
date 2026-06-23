import { useState, useEffect, useCallback } from 'react';
import { DayRecord, Subject, SubjectProgress, StudyStats, SUBJECTS } from '../types';

const STORAGE_KEY = 'studyTracker_records';

const getTodayString = () => new Date().toISOString().split('T')[0];

const createEmptyDayRecord = (date: string): DayRecord => ({
  date,
  subjects: SUBJECTS.map(subject => ({
    subject,
    completed: false,
    notes: '',
  })),
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

export function useStudyData() {
  const [records, setRecords] = useState<DayRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setRecords(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse stored data:', e);
        setRecords([]);
      }
    }
    setIsLoading(false);
  }, []);

  const saveRecords = useCallback((newRecords: DayRecord[]) => {
    setRecords(newRecords);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newRecords));
  }, []);

  const getTodayRecord = useCallback((): DayRecord => {
    const today = getTodayString();
    const existing = records.find(r => r.date === today);
    if (existing) return existing;

    return createEmptyDayRecord(today);
  }, [records]);

  const updateTodayRecord = useCallback((subject: Subject, updates: Partial<SubjectProgress>) => {
    const today = getTodayString();
    setRecords(prev => {
      const existingIndex = prev.findIndex(r => r.date === today);
      let newRecords: DayRecord[];

      if (existingIndex >= 0) {
        newRecords = [...prev];
        newRecords[existingIndex] = {
          ...newRecords[existingIndex],
          subjects: newRecords[existingIndex].subjects.map(s =>
            s.subject === subject ? { ...s, ...updates } : s
          ),
          updatedAt: new Date().toISOString(),
        };
      } else {
        const newRecord = createEmptyDayRecord(today);
        newRecord.subjects = newRecord.subjects.map(s =>
          s.subject === subject ? { ...s, ...updates } : s
        );
        newRecords = [...prev, newRecord];
      }

      localStorage.setItem(STORAGE_KEY, JSON.stringify(newRecords));
      return newRecords;
    });
  }, []);

  const resetToday = useCallback(() => {
    const today = getTodayString();
    setRecords(prev => {
      const newRecord = createEmptyDayRecord(today);
      const filtered = prev.filter(r => r.date !== today);
      const newRecords = [...filtered, newRecord];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newRecords));
      return newRecords;
    });
  }, []);

  const updateRecord = useCallback((date: string, subject: Subject, updates: Partial<SubjectProgress>) => {
    setRecords(prev => {
      const index = prev.findIndex(r => r.date === date);
      if (index < 0) return prev;

      const newRecords = [...prev];
      newRecords[index] = {
        ...newRecords[index],
        subjects: newRecords[index].subjects.map(s =>
          s.subject === subject ? { ...s, ...updates } : s
        ),
        updatedAt: new Date().toISOString(),
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(newRecords));
      return newRecords;
    });
  }, []);

  const deleteRecord = useCallback((date: string) => {
    setRecords(prev => {
      const newRecords = prev.filter(r => r.date !== date);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newRecords));
      return newRecords;
    });
  }, []);

  const calculateStats = useCallback((): StudyStats => {
    const sortedRecords = [...records].sort((a, b) => a.date.localeCompare(b.date));

    let totalDaysStudied = 0;
    let dbmsDays = 0;
    let cnDays = 0;
    let osDays = 0;
    let dsaDays = 0;

    sortedRecords.forEach(record => {
      const hasAnyCompleted = record.subjects.some(s => s.completed);
      if (!hasAnyCompleted) return;

      totalDaysStudied++;
      record.subjects.forEach(s => {
        if (s.completed) {
          switch (s.subject) {
            case 'DBMS': dbmsDays++; break;
            case 'CN': cnDays++; break;
            case 'OS': osDays++; break;
            case 'DSA': dsaDays++; break;
          }
        }
      });
    });

    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;

    const today = getTodayString();
    const datesWithStudy = new Set(
      sortedRecords
        .filter(r => r.subjects.some(s => s.completed))
        .map(r => r.date)
    );

    if (datesWithStudy.size > 0) {
      const sortedDates = Array.from(datesWithStudy).sort().reverse();

      let checkDate = new Date(today);
      for (let i = 0; i < sortedDates.length; i++) {
        const dateStr = checkDate.toISOString().split('T')[0];
        if (datesWithStudy.has(dateStr)) {
          currentStreak++;
          checkDate.setDate(checkDate.getDate() - 1);
        } else if (dateStr === sortedDates[0]) {
          checkDate.setDate(checkDate.getDate() - 1);
          i--;
        } else {
          break;
        }
      }

      let streak = 1;
      for (let i = 1; i < sortedDates.length; i++) {
        const prevDate = new Date(sortedDates[i - 1]);
        const currDate = new Date(sortedDates[i]);
        const diffDays = Math.floor((prevDate.getTime() - currDate.getTime()) / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
          streak++;
        } else {
          longestStreak = Math.max(longestStreak, streak);
          streak = 1;
        }
      }
      longestStreak = Math.max(longestStreak, streak, currentStreak);
    }

    return {
      totalDaysStudied,
      dbmsDays,
      cnDays,
      osDays,
      dsaDays,
      currentStreak,
      longestStreak,
    };
  }, [records]);

  const exportData = useCallback(() => {
    const dataStr = JSON.stringify(records, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `study-tracker-export-${getTodayString()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [records]);

  const exportCSV = useCallback(() => {
    const headers = ['Date', 'DBMS', 'DBMS Notes', 'CN', 'CN Notes', 'OS', 'OS Notes', 'DSA', 'DSA Notes'];
    const rows = records.map(record => {
      const getSubject = (subj: Subject) => record.subjects.find(s => s.subject === subj);
      const dbms = getSubject('DBMS')!;
      const cn = getSubject('CN')!;
      const os = getSubject('OS')!;
      const dsa = getSubject('DSA')!;

      return [
        record.date,
        dbms.completed ? 'Yes' : 'No',
        `"${dbms.notes.replace(/"/g, '""')}"`,
        cn.completed ? 'Yes' : 'No',
        `"${cn.notes.replace(/"/g, '""')}"`,
        os.completed ? 'Yes' : 'No',
        `"${os.notes.replace(/"/g, '""')}"`,
        dsa.completed ? 'Yes' : 'No',
        `"${dsa.notes.replace(/"/g, '""')}"`,
      ];
    });

    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `study-tracker-export-${getTodayString()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [records]);

  return {
    records,
    isLoading,
    getTodayRecord,
    updateTodayRecord,
    resetToday,
    updateRecord,
    deleteRecord,
    calculateStats,
    exportData,
    exportCSV,
  };
}
