import React, { useState } from 'react';
import { ExternalLink, KeyRound, Sparkles, X } from 'lucide-react';

interface GeminiSettingsModalProps {
  open: boolean;
  apiKey: string;
  serverConfigured: boolean;
  onSaveKey: (key: string) => void;
  onClose: () => void;
}

export const GeminiSettingsModal: React.FC<GeminiSettingsModalProps> = ({
  open,
  apiKey,
  serverConfigured,
  onSaveKey,
  onClose,
}) => {
  const [draft, setDraft] = useState(apiKey);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Gemini AI Food & Recipe Lookup
              </h2>
              <p className="text-xs text-slate-500">
                Optional — built-in food lookup already works offline
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-slate-600">
          Connect a free Gemini API key to look up any restaurant meal, brand item, or custom chicken recipe description in natural language. Your key is kept only in this browser session and is never stored in your database.
        </p>

        {serverConfigured && (
          <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
            A server-side Gemini API key is already active! You can leave this blank or override it below.
          </div>
        )}

        <div className="mt-4">
          <label className="mb-1 flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <KeyRound className="h-3.5 w-3.5 text-violet-600" />
            Gemini API Key
          </label>
          <input
            type="password"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="AIza..."
            className="font-mono-num w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-violet-500 focus:bg-white focus:outline-none"
          />
          <a
            href="https://aistudio.google.com/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-violet-700 hover:underline"
          >
            Get a free key from Google AI Studio
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          {apiKey && (
            <button
              type="button"
              onClick={() => {
                setDraft('');
                onSaveKey('');
                onClose();
              }}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100"
            >
              Clear Key
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onSaveKey(draft.trim());
              onClose();
            }}
            className="rounded-xl bg-violet-600 px-5 py-2 text-xs font-bold text-white hover:bg-violet-700"
          >
            Save Key
          </button>
        </div>
      </div>
    </div>
  );
};
