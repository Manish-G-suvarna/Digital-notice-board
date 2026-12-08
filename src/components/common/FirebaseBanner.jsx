import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Terminal, X } from 'lucide-react';
import { firebaseInitError, isFirebaseConfigured, missingEnvVars } from '../../firebase/config';

export default function FirebaseBanner() {
  const [openModal, setOpenModal] = useState(false);

  if (isFirebaseConfigured && !firebaseInitError) return null;

  return (
    <>
      <div className="bg-amber-500/10 border-b border-amber-500/30 text-amber-900 dark:text-amber-200 px-4 py-2.5 text-xs sm:text-sm">
        <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>
              {firebaseInitError ? (
                <>
                  <strong>Firebase Initialization Error:</strong> {firebaseInitError}
                </>
              ) : (
                <>
                  <strong>Firebase Not Connected:</strong> Missing{' '}
                  {missingEnvVars.length > 0 ? missingEnvVars.join(', ') : 'environment variables'}{' '}
                  in <code className="rounded bg-amber-500/20 px-1.5 py-0.5 font-mono text-xs">.env</code>.
                </>
              )}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setOpenModal(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white px-3 py-1 text-xs font-semibold transition-colors"
          >
            <Terminal className="h-3.5 w-3.5" />
            Setup Guide
          </button>
        </div>
      </div>

      {openModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden animate-slide-up">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400">
                  <Terminal className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Connect Your Firebase Project
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Quick 5-step setup for Firestore, Auth, and Storage
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpenModal(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm text-slate-700 dark:text-slate-300 max-h-[75vh] overflow-y-auto">
              <ol className="space-y-3 list-decimal list-inside">
                <li>
                  Open the{' '}
                  <a
                    href="https://console.firebase.google.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="text-brand-600 dark:text-brand-400 font-semibold underline"
                  >
                    Firebase Console
                  </a>{' '}
                  and select your project.
                </li>
                <li>
                  Enable <strong>Authentication → Email/Password</strong>,{' '}
                  <strong>Cloud Firestore</strong>, and <strong>Firebase Storage</strong>.
                </li>
                <li>
                  Register a <strong>Web App</strong> in Project Settings and copy the config values.
                </li>
                <li>
                  Save them in <code className="font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">.env</code>{' '}
                  and restart <code className="font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">npm run dev</code>.
                </li>
                <li>
                  Deploy <code className="font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">firestore.rules</code>, register a user, and set <code className="font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">role: &quot;admin&quot;</code> on their <code className="font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">users/&#123;uid&#125;</code> document in Firestore to grant Admin access.
                </li>
              </ol>

              <div className="flex items-center gap-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 p-3 text-xs text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>
                  Full step-by-step instructions are included in <strong>README.md</strong>.
                </span>
              </div>
            </div>

            <div className="flex justify-end border-t border-slate-200 dark:border-slate-800 px-6 py-3 bg-slate-50 dark:bg-slate-900/50">
              <button
                type="button"
                onClick={() => setOpenModal(false)}
                className="rounded-xl bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 text-sm font-semibold transition-colors"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
