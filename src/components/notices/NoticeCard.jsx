import {
  AlertCircle,
  Calendar,
  CalendarX2,
  Download,
  Eye,
  FileText,
  Image as ImageIcon,
  Sparkles,
  User,
} from 'lucide-react';
import { CATEGORY_META, NOTICE_CATEGORIES, PRIORITY_META } from '../../constants/notices';
import { getAttachmentURL, isImageAttachment } from '../../utils/attachmentUtils';
import { formatReadableDate, isNoticeExpired, isRecentNotice } from '../../utils/dateUtils';

export default function NoticeCard({ notice, onView }) {
  const categoryStyle =
    CATEGORY_META[notice.category] || CATEGORY_META[NOTICE_CATEGORIES[0]];
  const priorityStyle = PRIORITY_META[notice.priority] || PRIORITY_META.Low;
  const isUrgent = notice.priority === 'High';
  const expired = notice.status === 'Expired' || isNoticeExpired(notice.expiryDate);
  const recent = !expired && isRecentNotice(notice.publishedDate, notice.createdAt);
  const attachmentURL = getAttachmentURL(notice);
  const isImage = isImageAttachment(attachmentURL, notice.attachmentName, notice.attachmentType);

  return (
    <article
      className={`group relative flex flex-col justify-between rounded-2xl border bg-white dark:bg-slate-900/95 p-5 shadow-sm card-hover overflow-hidden ${
        isUrgent && !expired
          ? 'border-red-300 dark:border-red-800/80 ring-1 ring-red-500/20 bg-gradient-to-b from-red-50/50 via-white to-white dark:from-red-950/20 dark:via-slate-900 dark:to-slate-900'
          : 'border-slate-200 dark:border-slate-800'
      } ${expired ? 'opacity-75' : ''}`}
    >
      {/* Top gradient accent bar */}
      <div
        className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${
          isUrgent && !expired ? 'from-red-500 via-rose-500 to-orange-500' : categoryStyle.accent
        }`}
      />

      <div className="space-y-3.5 pt-1">
        {/* Badges row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${categoryStyle.badge}`}
          >
            {notice.category}
          </span>

          <div className="flex items-center gap-1.5">
            {recent && (
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
                <Sparkles className="h-2.5 w-2.5" />
                New
              </span>
            )}
            {expired ? (
              <span className="inline-flex items-center rounded-full bg-slate-200 dark:bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Expired
              </span>
            ) : (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${priorityStyle.badge}`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${priorityStyle.dot} ${
                    isUrgent ? 'animate-ping' : ''
                  }`}
                />
                {isUrgent ? 'Urgent' : notice.priority}
              </span>
            )}
          </div>
        </div>

        {/* Title */}
        <h3
          onClick={() => onView?.(notice)}
          className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug line-clamp-2 cursor-pointer group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors"
        >
          {isUrgent && !expired && (
            <AlertCircle className="inline h-4 w-4 text-red-600 dark:text-red-400 mr-1.5 -mt-0.5" />
          )}
          {notice.title}
        </h3>

        {/* Image Preview Thumbnail (if uploaded image) */}
        {attachmentURL && isImage && (
          <div
            onClick={() => onView?.(notice)}
            className="cursor-pointer overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 h-36"
          >
            <img
              src={attachmentURL}
              alt={notice.attachmentName || notice.title}
              loading="lazy"
              className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        )}

        {/* Description */}
        <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
          {notice.description}
        </p>
      </div>

      {/* Metadata & Actions */}
      <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
        <div className="grid grid-cols-2 gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-brand-500 shrink-0" />
            <span className="truncate">Pub: {formatReadableDate(notice.publishedDate)}</span>
          </div>
          <div className="flex items-center gap-1.5 justify-end">
            <CalendarX2 className="h-3.5 w-3.5 text-rose-500 shrink-0" />
            <span className="truncate">Exp: {formatReadableDate(notice.expiryDate)}</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 truncate max-w-[130px]">
            <User className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{notice.createdBy || 'College Admin'}</span>
          </span>

          <div className="flex items-center gap-2 shrink-0">
            {attachmentURL && (
              <a
                href={attachmentURL}
                target="_blank"
                rel="noopener noreferrer"
                download={notice.attachmentName || true}
                title={isImage ? 'View / Download image' : 'Download attachment'}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-brand-50 dark:hover:bg-brand-950/50 hover:text-brand-700 dark:hover:text-brand-300 hover:border-brand-200 dark:hover:border-brand-800 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{isImage ? 'Image' : 'PDF/File'}</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => onView?.(notice)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-brand-600 hover:bg-brand-600 dark:hover:bg-brand-500 text-white px-3 py-1.5 text-xs font-semibold transition-colors shadow-sm"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Details</span>
            </button>
          </div>
        </div>

        {attachmentURL && (
          <div className="flex items-center gap-1.5 text-[11px] text-brand-600 dark:text-brand-400 truncate">
            {isImage ? (
              <ImageIcon className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <FileText className="h-3.5 w-3.5 shrink-0" />
            )}
            <span className="truncate">
              {notice.attachmentName || (isImage ? 'Attached Image' : 'Attached Document / PDF')}
            </span>
          </div>
        )}
      </div>
    </article>
  );
}
