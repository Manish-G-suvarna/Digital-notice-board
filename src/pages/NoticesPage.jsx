import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Megaphone, Sparkles } from 'lucide-react';
import { NOTICE_CATEGORIES } from '../constants/notices';
import { useNotices } from '../context/NoticeContext';
import { filterNotices } from '../utils/filterNotices';
import { NoticeSkeletonGrid } from '../components/common/LoadingSpinner';
import NoticeCard from '../components/notices/NoticeCard';
import NoticeDetailModal from '../components/notices/NoticeDetailModal';
import NoticeFilterBar from '../components/notices/NoticeFilterBar';
import DemoNoticesBanner from '../components/common/DemoNoticesBanner';

export default function NoticesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';

  const {
    activePublishedNotices,
    isDemoData,
    fallbackReason,
    loading,
    error,
    markNoticeAsSeen,
  } = useNotices();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(
    NOTICE_CATEGORIES.includes(initialCategory) ? initialCategory : 'All'
  );
  const [selectedPriority, setSelectedPriority] = useState('All');
  const [selectedDate, setSelectedDate] = useState('');
  const [dateRangePreset, setDateRangePreset] = useState('all');
  const [sortOrder, setSortOrder] = useState('newest');
  const [selectedNotice, setSelectedNotice] = useState(null);

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat && NOTICE_CATEGORIES.includes(paramCat)) {
      setSelectedCategory(paramCat);
    }
  }, [searchParams]);

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    if (cat === 'All') {
      searchParams.delete('category');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ category: cat }, { replace: true });
    }
  };

  const handleReset = () => {
    setSearchQuery('');
    handleCategoryChange('All');
    setSelectedPriority('All');
    setSelectedDate('');
    setDateRangePreset('all');
    setSortOrder('newest');
  };

  const filtered = useMemo(
    () =>
      filterNotices(activePublishedNotices, {
        searchQuery,
        category: selectedCategory,
        priority: selectedPriority,
        selectedDate,
        dateRangePreset,
        sortOrder,
      }),
    [
      activePublishedNotices,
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

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-800 px-3 py-1 text-xs font-bold text-brand-700 dark:text-brand-300">
            <Sparkles className="h-3.5 w-3.5" />
            {isDemoData ? 'Sample Notice Preview' : 'Real-Time College Notice Board'}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-2">
            Published Campus Notices
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1">
            Search, filter by category, priority, or date, and download official attachments.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 shadow-sm">
          Showing <span className="text-brand-600 dark:text-brand-400 font-bold">{filtered.length}</span>{' '}
          of {activePublishedNotices.length} active notices
        </div>
      </div>

      {/* Category Quick Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => handleCategoryChange('All')}
          className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition-all ${
            selectedCategory === 'All'
              ? 'bg-brand-600 text-white shadow-md shadow-brand-500/20'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          All Categories
        </button>
        {NOTICE_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => handleCategoryChange(cat)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition-all ${
              selectedCategory === cat
                ? 'bg-brand-600 text-white shadow-md shadow-brand-500/20'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Search & Filter Bar */}
      <NoticeFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={handleCategoryChange}
        selectedPriority={selectedPriority}
        onPriorityChange={setSelectedPriority}
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
        dateRangePreset={dateRangePreset}
        onDateRangePresetChange={setDateRangePreset}
        sortOrder={sortOrder}
        onSortOrderChange={setSortOrder}
        onReset={handleReset}
      />

      {isDemoData ? (
        <DemoNoticesBanner reason={fallbackReason} error={error} />
      ) : error ? (
        <div className="rounded-2xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-4 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      ) : null}

      {/* Results */}
      {loading ? (
        <NoticeSkeletonGrid count={6} />
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-12 text-center space-y-3">
          <Megaphone className="h-10 w-10 text-slate-400 mx-auto" />
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            No notices available
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {activePublishedNotices.length === 0
              ? 'No active notices have been published yet.'
              : 'Try clearing your search keywords or selecting a different category or timeframe.'}
          </p>
          {activePublishedNotices.length > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center rounded-xl bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 text-sm font-semibold transition-colors"
            >
              Reset All Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((notice) => (
            <NoticeCard key={notice.id} notice={notice} onView={handleViewNotice} />
          ))}
        </div>
      )}

      <NoticeDetailModal notice={selectedNotice} onClose={() => setSelectedNotice(null)} />
    </div>
  );
}
