import React from 'react';
import {AlertCircle, X} from 'lucide-react';

interface ResetConfirmModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ResetConfirmModal: React.FC<ResetConfirmModalProps> = ({
  open,
  onCancel,
  onConfirm,
}) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1e2a3b]/40 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#d6e2ef] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ebf3fb] text-[#2c609e]">
              <AlertCircle className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2
              id="reset-modal-title"
              className="font-storybook text-xl font-bold text-[#1e2a3b]"
            >
              Почати історію спочатку?
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Закрити вікно"
            className="rounded-lg p-1.5 text-[#687a91] hover:bg-[#f2f6fb] hover:text-[#1e2a3b] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#4b5d75]">
          Усі твої записи в сніговій кулі будуть очищені, і ти зможеш придумати зовсім нову зимову казку з чистого аркуша.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-[#cddae8] bg-white px-4 py-2.5 text-sm font-semibold text-[#364961] hover:bg-[#f3f7fc] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Залишити записи
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-xl bg-[#2c609e] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#234e82] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Так, почати спочатку
          </button>
        </div>
      </div>
    </div>
  );
};
