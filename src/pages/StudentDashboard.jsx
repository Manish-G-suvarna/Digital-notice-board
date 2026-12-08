import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCheck,
  FolderKanban,
  LayoutGrid,
  Megaphone,
  Sparkles,
} from 'lucide-react';
import { CATEGORY_META, NOTICE_CATEGORIES } from '../constants/notices';
import { useAuth } from '../context/AuthContext';
import { useNotices } from '../context/NoticeContext';
import { filterNotices } from '../utils/filterNotices';
import DashboardLayout from '../components/layout/DashboardLayout';
import { NoticeSkeletonGrid } from '../components/common/LoadingSpinner';
import NoticeCard from '../components/notices/NoticeCard';
import NoticeDetailModal from '../components/notices/NoticeDetailModal';
import NoticeFilterBar from '../components/notices/NoticeFilterBar';
import DemoNoticesBanner from '../components/common/DemoNoticesBanner';

export default function StudentDashboard() {
  const { userProfile } = useAuth();
  const {
    activePublishedNotices,
    urgentNotices,
    recentNotices,
    unreadNotices,
    isDemoData,
    fallbackReason,
    loading,
    error,
    markNoticeAsSeen,
    markAllRecentAsSeen,
  } = useNotices();

  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedPriority, setSelectedPriority] = useState('All');
  const [selectedDate, setSelectedDate] = useState('');
  const [dateRangePreset, setDateRangePreset] = useState('all');
  const [sortOrder, setSortOrder] = useState('newest');
  const [selectedNotice, setSelectedNotice] = useState(null);

  const navItems = [
    { id: 'all', label: 'All Notices', icon: LayoutGrid, badge: activePublishedNotices.length },
    { id: 'urgent', label: 'Important / Urgent', icon: AlertTriangle, badge: urgentNotices.length },
    { id: 'recent', label: 'Latest Announcements', icon: Sparkles, badge: unreadNotices.length },
    { id: 'categories', label: 'By Category', icon: FolderKanban },
  ];

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedPriority('All');
    setSelectedDate('');
    setDateRangePreset('all');
    setSortOrder('newest');
  };

  const baseList = useMemo(() => {
    if (activeTab === 'urgent') return urgentNotices;
    if (activeTab === 'recent') return recentNotices;
    return activePublishedNotices;
  }, [activeTab, activePublishedNotices, urgentNotices, recentNotices]);

  const filtered = useMemo(
    () =>
      filterNotices(baseList, {
        searchQuery,
        category: selectedCategory,
        priority: selectedPriority,
        selectedDate,
        dateRangePreset,
        sortOrder,
      }),
    [
      baseList,
      searchQuery,
      selectedCategory,
      selectedPriority,
      selectedDate,
      dateRangePreset,
      sortOrder,
    ]
  );

  const handleViewNotice = (notice) => {
    markNoticeAsSeen(notice.id);
    setSelectedNotice(notice);
  };

  const displayName = userProfile?.fullName || userProfile?.name || 'User';

  return (
    <DashboardLayout
      title="User Dashboard"
      subtitle={`Welcome back, ${displayName} • ${
        userProfile?.department || 'Campus Member'
      }`}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(tab) => {
        setActiveTab(tab);
        if (tab !== 'categories') {
          setSelectedCategory('All');
        }
      }}
    >
      <div className="space-y-6">
        {isDemoData && <DemoNoticesBanner reason={fallbackReason} error={error} />}

        {/* Welcome Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-brand-600 via-indigo-600 to-violet-600 text-white p-6 sm:p-7 shadow-xl shadow-brand-500/20">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur">
                <Bell className="h-3.5 w-3.5" />
                {unreadNotices.length > 0
                  ? `${unreadNotices.length} unread recent notice${
                      unreadNotices.length > 1 ? 's' : ''
                    }`
                  : 'All caught up with recent notices'}
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
                Hello, {displayName}!
              </h2>
              <p className="text-sm text-white/85">
                {userProfile?.department || 'Computer Science & Engineering'} • Read-only access to
                verified campus announcements in real time.
              </p>
            </div>

            {unreadNotices.length > 0 && (
              <button
                type="button"
                onClick={markAllRecentAsSeen}
                className="self-start md:self-center inline-flex items-center gap-2 rounded-xl bg-white text-brand-700 hover:bg-brand-50 px-4 py-2.5 text-xs sm:text-sm font-bold shadow-md transition-colors"
              >
                <CheckCheck className="h-4 w-4" />
                Mark Recent as Read
              </button>
            )}
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Active Notices
            </p>
            <p className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {activePublishedNotices.length}
            </p>
          </div>
          <div className="rounded-2xl border border-red-200 dark:border-red-900/70 bg-red-50/60 dark:bg-red-950/30 p-4 shadow-sm">
            <p className="text-xs font-semibold text-red-700 dark:text-red-300">Urgent Notices</p>
            <p className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-red-700 dark:text-red-300">
              {urgentNotices.length}
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/70 bg-emerald-50/60 dark:bg-emerald-950/30 p-4 shadow-sm">
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              Latest (48h)
            </p>
            <p className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-emerald-700 dark:text-emerald-300">
              {recentNotices.length}
            </p>
          </div>
          <div className="rounded-2xl border border-brand-200 dark:border-brand-900/70 bg-brand-50/60 dark:bg-brand-950/30 p-4 shadow-sm">
            <p className="text-xs font-semibold text-brand-700 dark:text-brand-300">
              Unread (48h)
            </p>
            <p className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-brand-700 dark:text-brand-300">
              {unreadNotices.length}
            </p>
          </div>
        </div>

        {/* Category Selector View */}
        {activeTab === 'categories' && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {NOTICE_CATEGORIES.map((cat) => {
              const count = activePublishedNotices.filter((n) => n.category === cat).length;
              const active = selectedCategory === cat;
              const meta = CATEGORY_META[cat];
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(active ? 'All' : cat)}
                  className={`text-left rounded-2xl border p-4 transition-all ${
                    active
                      ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/50 ring-2 ring-brand-500/20'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-brand-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`inline-flex rounded-lg bg-gradient-to-r ${meta.accent} px-2.5 py-0.5 text-[11px] font-bold text-white`}
                    >
                      {meta.short}
                    </span>
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      {count}
                    </span>
                  </div>
                  <p className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    {cat}
                  </p>
                </button>
              );
            })}
          </div>
        )}

        {/* Recently Published Highlight */}
        {activeTab === 'all' && recentNotices.length > 0 && (
          <div className="rounded-2xl border border-brand-200/80 dark:border-brand-900/70 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400 flex items-center gap-1.5">
                <Sparkles className="h-4 w-4" />
                Latest Announcements (Last 48 Hours)
              </h3>
              <button
                type="button"
                onClick={() => setActiveTab('recent')}
                className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline"
              >
                View all ({recentNotices.length})
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {recentNotices.slice(0, 3).map((notice) => (
                <button
                  key={notice.id}
                  type="button"
                  onClick={() => handleViewNotice(notice)}
                  className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 hover:border-brand-400 p-3.5 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[11px] font-bold text-brand-600 dark:text-brand-400 truncate">
                      {notice.category}
                    </span>
                    {notice.priority === 'High' && (
                      <span className="rounded-full bg-red-100 dark:bg-red-950 px-2 py-0.5 text-[10px] font-bold text-red-700 dark:text-red-300">
                        Urgent
                      </span>
                    )}
                  </div>
                  <p className="font-semibold text-sm text-slate-900 dark:text-white line-clamp-1">
                    {notice.title}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Filter Bar */}
        <NoticeFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          selectedPriority={selectedPriority}
          onPriorityChange={setSelectedPriority}
          selectedDate={selectedDate}
          onDateChange={setSelectedDate}
          dateRangePreset={dateRangePreset}
          onDateRangePresetChange={setDateRangePreset}
          sortOrder={sortOrder}
          onSortOrderChange={setSortOrder}
          onReset={handleResetFilters}
        />

        {error && !isDemoData && (
          <div className="rounded-2xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-4 text-sm text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        {/* Notices Grid */}
        {loading ? (
          <NoticeSkeletonGrid count={6} />
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-10 text-center space-y-3">
            <Megaphone className="h-10 w-10 text-slate-400 mx-auto" />
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              No notices available
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Try resetting filters or switching tabs to view all active college announcements.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((notice) => (
              <NoticeCard key={notice.id} notice={notice} onView={handleViewNotice} />
            ))}
          </div>
        )}
      </div>

      <NoticeDetailModal notice={selectedNotice} onClose={() => setSelectedNotice(null)} />
    </DashboardLayout>
  );
}
