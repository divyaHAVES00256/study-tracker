import { StudyStats } from '../types';
import { TrendingUp, Calendar, Target, Flame, Download, FileJson, FileSpreadsheet } from 'lucide-react';

interface AnalyticsProps {
  stats: StudyStats;
  onExportJSON: () => void;
  onExportCSV: () => void;
}

export function Analytics({ stats, onExportJSON, onExportCSV }: AnalyticsProps) {
  const totalPossible = stats.dbmsDays + stats.cnDays + stats.osDays + stats.dsaDays;
  const subjectData = [
    { name: 'DBMS', days: stats.dbmsDays, color: 'bg-blue-500' },
    { name: 'CN', days: stats.cnDays, color: 'bg-green-500' },
    { name: 'OS', days: stats.osDays, color: 'bg-purple-500' },
    { name: 'DSA', days: stats.dsaDays, color: 'bg-orange-500' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Progress Analytics</h2>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Track your study performance and streaks</p>
      </div>

      {/* Streak Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<Flame className="w-6 h-6 text-orange-500" />}
          label="Current Streak"
          value={stats.currentStreak}
          suffix="days"
          highlight
        />
        <StatCard
          icon={<TrendingUp className="w-6 h-6 text-green-500" />}
          label="Longest Streak"
          value={stats.longestStreak}
          suffix="days"
        />
        <StatCard
          icon={<Calendar className="w-6 h-6 text-blue-500" />}
          label="Total Days"
          value={stats.totalDaysStudied}
          suffix="studied"
        />
        <StatCard
          icon={<Target className="w-6 h-6 text-purple-500" />}
          label="Subjects Done"
          value={totalPossible}
          suffix="total"
        />
      </div>

      {/* Subject Breakdown */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Subject Distribution</h3>
        <div className="space-y-4">
          {subjectData.map(subject => {
            const percent = stats.totalDaysStudied > 0
              ? (subject.days / stats.totalDaysStudied) * 100
              : 0;
            return (
              <div key={subject.name}>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-gray-700 dark:text-gray-300">{subject.name}</span>
                  <span className="text-sm text-gray-600 dark:text-gray-400">{subject.days} days</span>
                </div>
                <div className="h-4 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${subject.color} rounded-full transition-all duration-500`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Subject Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SubjectStatCard name="DBMS" days={stats.dbmsDays} color="blue" />
        <SubjectStatCard name="CN" days={stats.cnDays} color="green" />
        <SubjectStatCard name="OS" days={stats.osDays} color="purple" />
        <SubjectStatCard name="DSA" days={stats.dsaDays} color="orange" />
      </div>

      {/* Export Section */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Export Data</h3>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          Download your study history for backup or analysis.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={onExportJSON}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors"
          >
            <FileJson className="w-4 h-4" />
            Export as JSON
          </button>
          <button
            onClick={onExportCSV}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Export as CSV
          </button>
        </div>
      </div>
    </div>
  );
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  suffix: string;
  highlight?: boolean;
}

function StatCard({ icon, label, value, suffix, highlight }: StatCardProps) {
  return (
    <div className={`rounded-xl p-5 ${
      highlight
        ? 'bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 border-2 border-orange-200 dark:border-orange-700'
        : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700'
    } shadow-sm`}>
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <span className="text-sm font-medium text-gray-600 dark:text-gray-400">{label}</span>
      </div>
      <div className="flex items-baseline gap-2">
        <span className={`text-3xl font-bold ${highlight ? 'text-orange-600 dark:text-orange-400' : 'text-gray-900 dark:text-white'}`}>
          {value}
        </span>
        <span className="text-sm text-gray-500 dark:text-gray-400">{suffix}</span>
      </div>
    </div>
  );
}

interface SubjectStatCardProps {
  name: string;
  days: number;
  color: 'blue' | 'green' | 'purple' | 'orange';
}

function SubjectStatCard({ name, days, color }: SubjectStatCardProps) {
  const colorClasses = {
    blue: 'bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-700',
    green: 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300 border-green-200 dark:border-green-700',
    purple: 'bg-purple-100 dark:bg-purple-900/20 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-700',
    orange: 'bg-orange-100 dark:bg-orange-900/20 text-orange-800 dark:text-orange-300 border-orange-200 dark:border-orange-700',
  };

  return (
    <div className={`rounded-xl p-4 border ${colorClasses[color]}`}>
      <div className="text-2xl font-bold">{days}</div>
      <div className="text-sm font-medium opacity-80">{name}</div>
    </div>
  );
}
