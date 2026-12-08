import { AlertTriangle } from 'lucide-react';

const REASON_MESSAGES = {
  empty: 'Firestore returned no active notices.',
  'permission-denied':
    'Firestore denied the notice read. Publish the project Firestore rules to allow public reads of Active notices.',
  unavailable: 'Firestore is currently unreachable.',
  'not-configured': 'Firebase is not configured for this app.',
};

export default function DemoNoticesBanner({ reason, error }) {
  return (
    <div
      role="status"
      className="rounded-2xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-4 text-amber-950 dark:text-amber-100"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
        <div className="space-y-1">
          <p className="font-bold">Preview notices shown — these are not saved to Firestore.</p>
          <p className="text-sm text-amber-900/90 dark:text-amber-200/90">
            {REASON_MESSAGES[reason] || 'Live notices could not be loaded.'}
          </p>
          {error && <p className="text-sm">{error}</p>}
        </div>
      </div>
    </div>
  );
}
