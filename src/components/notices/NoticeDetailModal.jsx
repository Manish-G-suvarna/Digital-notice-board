import { useEffect } from 'react';
import {
  AlertTriangle,
  Calendar,
  CalendarX2,
  Download,
  ExternalLink,
  FileText,
  Tag,
  User,
  X,
} from 'lucide-react';
import { CATEGORY_META, NOTICE_CATEGORIES, PRIORITY_META } from '../../constants/notices';
import { getAttachmentURL, isImageAttachment } from '../../utils/attachmentUtils';
import { formatReadableDate, isNoticeExpired } from '../../utils/dateUtils';

export default function NoticeDetailModal({ notice, onClose }) {
  useEffect(() => {
    if (!notice) return undefined;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [notice, onClose]);

  if (!notice) return null;

  const categoryStyle =
    CATEGORY_META[notice.category] || CATEGORY_META[NOTICE_CATEGORIES[0]];
  const priorityStyle = PRIORITY_META[notice.priority] || PRIORITY_META.Low;
  const expired = notice.status === 'Expired' || isNoticeExpired(notice.expiryDate);
  const attachmentURL = getAttachmentURL(notice);
  const isImage = isImageAttachment(attachmentURL, notice.attachmentName, notice.attachmentType);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Banner */}
        <div
          className={`h-2 w-full bg-gradient-to-r ${
            notice.priority === 'High'
              ? 'from-red-500 via-rose-500 to-orange-500'
              : categoryStyle.accent
          }`}
        />

        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 px-6 py-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${categoryStyle.badge}`}
              >
                <Tag className="h-3 w-3" />
                {notice.category}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold ${priorityStyle.badge}`}
              >
                {notice.priority === 'High' && <AlertTriangle className="h-3 w-3" />}
                {priorityStyle.label} Priority
              </span>
              {expired ? (
                <span className="inline-flex items-center rounded-full bg-slate-200 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Expired
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full bg-emerald-100 dark:bg-emerald-950/60 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  Active
                </span>
              )}
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
              {notice.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close notice details"
            className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          {/* Meta Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-brand-500" /> Published Date
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                {formatReadableDate(notice.publishedDate)}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <CalendarX2 className="h-3.5 w-3.5 text-rose-500" /> Expiry Date
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                {formatReadableDate(notice.expiryDate)}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <User className="h-3.5 w-3.5 text-emerald-500" /> Issued By
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white truncate">
                {notice.createdBy || 'College Administration'}
              </p>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Official Notice Description
            </h3>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 p-4 sm:p-5 text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
              {notice.description}
            </div>
          </div>

          {/* Uploaded Image Preview */}
          {attachmentURL && isImage && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Notice Image Attachment
              </h3>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 overflow-hidden">
                <img
                  src={attachmentURL}
                  alt={notice.attachmentName || notice.title}
                  className="w-full max-h-96 object-contain mx-auto"
                />
              </div>
            </div>
          )}

          {/* Attachment Download / Open */}
          {attachmentURL && (
            <div className="rounded-2xl border border-brand-200 dark:border-brand-900 bg-brand-50/60 dark:bg-brand-950/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white shrink-0">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {notice.attachmentName || 'Official Notice Attachment'}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Click to open or download attached {isImage ? 'image' : 'PDF / document'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={attachmentURL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 dark:border-brand-800 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-brand-700 dark:text-brand-300 hover:bg-brand-50 dark:hover:bg-brand-950 transition-colors"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open
                </a>
                <a
                  href={attachmentURL}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={notice.attachmentName || true}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 text-xs font-semibold shadow-sm transition-colors"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 px-6 py-4 bg-slate-50 dark:bg-slate-900/60">
          <span className="text-xs text-slate-400 font-mono">
            ID: {notice.noticeId || notice.id}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white px-5 py-2 text-sm font-semibold transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
