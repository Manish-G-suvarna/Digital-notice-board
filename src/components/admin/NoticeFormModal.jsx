import { useEffect, useState } from 'react';
import {
  AlertCircle,
  FileUp,
  Link as LinkIcon,
  Loader2,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import {
  NOTICE_CATEGORIES,
  NOTICE_STATUSES,
  PRIORITY_LEVELS,
} from '../../constants/notices';
import {
  deleteNoticeAttachmentByURL,
  uploadNoticeAttachment,
} from '../../services/noticeService';
import { getAttachmentURL, isImageAttachment } from '../../utils/attachmentUtils';
import {
  addDaysInputString,
  getTodayInputString,
  toInputDateString,
} from '../../utils/dateUtils';

export default function NoticeFormModal({ isOpen, initialNotice, onClose, onSave }) {
  const isEditing = Boolean(initialNotice);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(NOTICE_CATEGORIES[0]);
  const [priority, setPriority] = useState('Medium');
  const [publishedDate, setPublishedDate] = useState(getTodayInputString());
  const [expiryDate, setExpiryDate] = useState(addDaysInputString(14));
  const [status, setStatus] = useState('Active');
  const [attachmentURL, setAttachmentURL] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [attachmentType, setAttachmentType] = useState('');

  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setUploadProgress(0);

    if (initialNotice) {
      setTitle(initialNotice.title || '');
      setDescription(initialNotice.description || '');
      setCategory(
        NOTICE_CATEGORIES.includes(initialNotice.category)
          ? initialNotice.category
          : NOTICE_CATEGORIES[0]
      );
      setPriority(initialNotice.priority || 'Medium');
      setPublishedDate(toInputDateString(initialNotice.publishedDate) || getTodayInputString());
      setExpiryDate(toInputDateString(initialNotice.expiryDate) || addDaysInputString(14));
      setStatus(initialNotice.status === 'Expired' ? 'Expired' : 'Active');
      setAttachmentURL(getAttachmentURL(initialNotice));
      setAttachmentName(initialNotice.attachmentName || '');
      setAttachmentType(initialNotice.attachmentType || '');
    } else {
      setTitle('');
      setDescription('');
      setCategory(NOTICE_CATEGORIES[0]);
      setPriority('Medium');
      setPublishedDate(getTodayInputString());
      setExpiryDate(addDaysInputString(14));
      setStatus('Active');
      setAttachmentURL('');
      setAttachmentName('');
      setAttachmentType('');
    }
  }, [isOpen, initialNotice]);

  if (!isOpen) return null;

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    setUploading(true);
    setUploadProgress(0);

    try {
      const result = await uploadNoticeAttachment(file, (pct) => setUploadProgress(pct));
      setAttachmentURL(result.url);
      setAttachmentName(result.name);
      setAttachmentType(result.type || '');
    } catch (err) {
      setError(err?.message || 'File upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveAttachment = async () => {
    const prevUrl = attachmentURL;
    setAttachmentURL('');
    setAttachmentName('');
    setAttachmentType('');
    if (prevUrl && prevUrl !== getAttachmentURL(initialNotice)) {
      await deleteNoticeAttachmentByURL(prevUrl);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (title.trim().length < 3) {
      setError('Notice title must be at least 3 characters.');
      return;
    }
    if (description.trim().length < 10) {
      setError('Notice description must be at least 10 characters.');
      return;
    }
    if (!publishedDate || !expiryDate) {
      setError('Please select both Published Date and Expiry Date.');
      return;
    }
    if (expiryDate < publishedDate) {
      setError('Expiry date cannot be earlier than the publication date.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        title,
        description,
        category,
        priority,
        publishedDate,
        expiryDate,
        status,
        attachmentURL,
        attachmentName: attachmentName || (attachmentURL ? 'Notice Attachment' : ''),
        attachmentType,
      });
      onClose();
    } catch (err) {
      setError(err?.message || 'Failed to save notice.');
    } finally {
      setSaving(false);
    }
  };

  const previewIsImage = isImageAttachment(attachmentURL, attachmentName, attachmentType);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-6 py-4">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {isEditing ? 'Edit Notice' : 'Create & Publish Notice'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isEditing
                ? 'Update notice details, dates, priority, or attachments.'
                : 'Active notices are synced in real time to all users.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[78vh] overflow-y-auto">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3 text-xs sm:text-sm text-red-700 dark:text-red-300">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Notice Title *
            </label>
            <input
              type="text"
              required
              maxLength={200}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., 5th Semester End-Term Examination Time Table"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          {/* Category + Priority */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Notice Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              >
                {NOTICE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Priority Level *
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              >
                {PRIORITY_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl === 'High' ? 'High (Urgent Highlight)' : lvl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Dates + Status */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Published Date *
              </label>
              <input
                type="date"
                required
                value={publishedDate}
                onChange={(e) => setPublishedDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Expiry Date *
              </label>
              <input
                type="date"
                required
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Notice Status *
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              >
                {NOTICE_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Notice Description *
            </label>
            <textarea
              required
              rows={5}
              maxLength={5000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write complete announcement details, venue, timings, eligibility, or instructions..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          {/* Attachment Upload / URL */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Attachment or Image (Optional)
              </label>
              {attachmentURL && (
                <button
                  type="button"
                  onClick={handleRemoveAttachment}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove Attachment
                </button>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-brand-400 dark:border-brand-700 bg-white dark:bg-slate-900 hover:bg-brand-50 dark:hover:bg-brand-950/40 px-4 py-2.5 text-xs font-bold text-brand-700 dark:text-brand-300 transition-colors shrink-0">
                {uploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Uploading {uploadProgress}%</span>
                  </>
                ) : (
                  <>
                    <FileUp className="h-4 w-4" />
                    <span>Upload PDF / Image</span>
                  </>
                )}
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.webp,.gif,.doc,.docx"
                  onChange={handleFileChange}
                  disabled={uploading}
                  className="hidden"
                />
              </label>

              <div className="relative flex-1">
                <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="url"
                  value={attachmentURL}
                  onChange={(e) => setAttachmentURL(e.target.value)}
                  placeholder="Or paste PDF / Image link (https://...)"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-white focus:border-brand-500 focus:outline-none"
                />
              </div>
            </div>

            {attachmentURL && (
              <div className="space-y-2">
                <input
                  type="text"
                  value={attachmentName}
                  onChange={(e) => setAttachmentName(e.target.value)}
                  placeholder="Attachment display name (e.g., Exam_Schedule_2026.pdf)"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-700 dark:text-slate-200 focus:border-brand-500 focus:outline-none"
                />
                {previewIsImage && (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 p-2">
                    <img
                      src={attachmentURL}
                      alt={attachmentName || 'Uploaded notice image'}
                      className="max-h-40 rounded-lg object-contain mx-auto"
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-700 hover:to-indigo-700 disabled:opacity-60 text-white px-5 py-2.5 text-sm font-bold shadow-md shadow-brand-500/20 transition-all"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>{isEditing ? 'Update Notice' : 'Publish Notice'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
