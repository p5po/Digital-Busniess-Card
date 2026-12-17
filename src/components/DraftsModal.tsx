import React, { useState } from 'react';
import { FolderOpen, Plus, Trash2, X } from 'lucide-react';
import type { Language, SavedDraft } from '../types/card';
import { TRANSLATIONS } from '../lib/i18n';

interface DraftsModalProps {
  isOpen: boolean;
  drafts: SavedDraft[];
  currentName: string;
  lang: Language;
  onClose: () => void;
  onSaveCurrent: (label: string) => void;
  onLoadDraft: (draft: SavedDraft) => void;
  onDeleteDraft: (id: string) => void;
}

export const DraftsModal: React.FC<DraftsModalProps> = ({
  isOpen,
  drafts,
  currentName,
  lang,
  onClose,
  onSaveCurrent,
  onLoadDraft,
  onDeleteDraft,
}) => {
  const t = TRANSLATIONS[lang];
  const [label, setLabel] = useState(currentName || '');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = label.trim() || currentName.trim() || 'Untitled Card';
    onSaveCurrent(trimmed);
    setLabel('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drafts-modal-title"
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div>
            <h3 id="drafts-modal-title" className="text-base font-semibold text-slate-900">
              {t.draftsTitle}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">{t.draftsSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder={t.draftNamePlaceholder}
              className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-400"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              {t.draftSaveCurrent}
            </button>
          </form>

          {drafts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 py-8 px-4 text-center text-xs text-slate-500">
              {t.draftEmpty}
            </div>
          ) : (
            <div className="space-y-2">
              {drafts.map((draft) => (
                <div
                  key={draft.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 hover:border-slate-300 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {draft.label}
                    </div>
                    <div className="text-xs text-slate-500 truncate mt-0.5">
                      {draft.data.fullName || t.emptyNamePreview}
                      {draft.data.jobTitle ? ` · ${draft.data.jobTitle}` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onLoadDraft(draft);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-800 hover:bg-slate-200 text-xs font-semibold cursor-pointer"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                      {t.draftLoad}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteDraft(draft.id)}
                      aria-label={t.draftDelete}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
