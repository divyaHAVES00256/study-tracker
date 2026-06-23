import { useState } from 'react';
import { Sun, Moon, BookOpen, History, BarChart2, Menu, X } from 'lucide-react';
import { useStudyData } from './hooks/useStudyData';
import { useDarkMode } from './hooks/useDarkMode';
import { DailyTracker } from './components/DailyTracker';
import { History as HistoryComponent } from './components/History';
import { Analytics } from './components/Analytics';

type Tab = 'today' | 'history' | 'analytics';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('today');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isDark, toggle: toggleDarkMode } = useDarkMode();
  const {
    isLoading,
    getTodayRecord,
    updateTodayRecord,
    resetToday,
    updateRecord,
    deleteRecord,
    records,
    calculateStats,
    exportData,
    exportCSV,
  } = useStudyData();

  const todayRecord = getTodayRecord();
  const stats = calculateStats();

  const navItems = [
    { id: 'today' as Tab, label: 'Today', icon: <BookOpen className="w-5 h-5" /> },
    { id: 'history' as Tab, label: 'History', icon: <History className="w-5 h-5" /> },
    { id: 'analytics' as Tab, label: 'Analytics', icon: <BarChart2 className="w-5 h-5" /> },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-gray-600 dark:text-gray-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-green-500 flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">Study Tracker</h1>
                <p className="text-xs text-gray-500 dark:text-gray-400 hidden sm:block">Track your daily progress</p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1 bg-gray-100 dark:bg-gray-700 p-1 rounded-lg">
              {navItems.map(item => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    activeTab === item.id
                      ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={toggleDarkMode}
                className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                aria-label="Toggle dark mode"
              >
                {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>

              {/* Mobile menu button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <div className="md:hidden py-3 border-t border-gray-200 dark:border-gray-700">
              <nav className="flex flex-col gap-1">
                {navItems.map(item => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left ${
                      activeTab === item.id
                        ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                        : 'text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {item.icon}
                    <span className="font-medium">{item.label}</span>
                  </button>
                ))}
              </nav>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'today' && (
          <DailyTracker
            todayRecord={todayRecord}
            onUpdate={updateTodayRecord}
            onReset={resetToday}
          />
        )}
        {activeTab === 'history' && (
          <HistoryComponent
            records={records}
            onUpdate={updateRecord}
            onDelete={deleteRecord}
          />
        )}
        {activeTab === 'analytics' && (
          <Analytics
            stats={stats}
            onExportJSON={exportData}
            onExportCSV={exportCSV}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto py-6 text-center text-sm text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-700">
        <p>Study Tracker - Personal study progress tracking</p>
      </footer>
    </div>
  );
}

export default App;
