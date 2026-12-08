import { parseDateValue, toInputDateString } from './dateUtils';

export function filterNotices(
  notices,
  {
    searchQuery = '',
    category = 'All',
    priority = 'All',
    selectedDate = '',
    dateRangePreset = 'all',
    sortOrder = 'newest',
  } = {}
) {
  const q = searchQuery.trim().toLowerCase();
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const filtered = notices.filter((notice) => {
    if (category !== 'All' && notice.category !== category) return false;
    if (priority !== 'All' && notice.priority !== priority) return false;

    if (q) {
      const haystack = [notice.title, notice.description, notice.category, notice.createdBy]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    const pubInput = toInputDateString(notice.publishedDate);
    if (selectedDate && pubInput !== selectedDate) {
      return false;
    }

    if (!selectedDate && dateRangePreset !== 'all') {
      const pubDate = parseDateValue(notice.publishedDate) || parseDateValue(notice.createdAt);
      if (!pubDate) return false;

      if (dateRangePreset === 'today') {
        const pubDay = new Date(pubDate.getFullYear(), pubDate.getMonth(), pubDate.getDate());
        if (pubDay.getTime() !== todayStart.getTime()) return false;
      } else if (dateRangePreset === 'week') {
        const weekAgo = new Date(todayStart);
        weekAgo.setDate(weekAgo.getDate() - 7);
        if (pubDate < weekAgo) return false;
      } else if (dateRangePreset === 'month') {
        const monthAgo = new Date(todayStart);
        monthAgo.setDate(monthAgo.getDate() - 30);
        if (pubDate < monthAgo) return false;
      }
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    const aPub = (parseDateValue(a.publishedDate) || parseDateValue(a.createdAt) || new Date(0)).getTime();
    const bPub = (parseDateValue(b.publishedDate) || parseDateValue(b.createdAt) || new Date(0)).getTime();
    if (aPub !== bPub) {
      return sortOrder === 'oldest' ? aPub - bPub : bPub - aPub;
    }
    const aCreated = (parseDateValue(a.createdAt) || new Date(0)).getTime();
    const bCreated = (parseDateValue(b.createdAt) || new Date(0)).getTime();
    return sortOrder === 'oldest' ? aCreated - bCreated : bCreated - aCreated;
  });
}
