import React, { useEffect, useCallback } from 'react';
import { useConfirmState } from '../../hooks/useConfirm';

export const ConfirmDialog: React.FC = () => {
  const { options, close } = useConfirmState();

  const handleReject = useCallback(() => {
    options?.reject?.();
    close();
  }, [options, close]);

  const handleAccept = useCallback(() => {
    options?.accept?.();
    close();
  }, [options, close]);

  useEffect(() => {
    if (!options) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleReject();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [options, handleReject]);

  if (!options) return null;

  const header = options.header || 'Confirmation';
  const acceptLabel = options.acceptLabel || 'Confirm';
  const rejectLabel = options.rejectLabel || 'Cancel';
  const isDanger = options.severity === 'danger' || header.toLowerCase().includes('delete');

  return (
    <div
      className="tracker-modal-backdrop animate-fadeIn"
      role="dialog"
      aria-modal="true"
      onClick={handleReject}
    >
      <div
        className="tracker-modal-panel space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-slate-800">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100">
            {header}
          </h3>
          <button
            type="button"
            className="text-gray-400 hover:text-gray-500 dark:hover:text-slate-300 transition-colors"
            aria-label="Close"
            onClick={handleReject}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="py-2">
          <p className="text-sm text-gray-700 dark:text-slate-300 leading-relaxed">
            {options.message}
          </p>
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100 dark:border-slate-800">
          <button
            type="button"
            data-test-id="confirm-dialog-cancel-btn"
            className="tracker-btn tracker-btn-secondary"
            onClick={handleReject}
          >
            {rejectLabel}
          </button>
          <button
            type="button"
            data-test-id="confirm-dialog-accept-btn"
            className={`tracker-btn ${isDanger ? 'tracker-btn-danger' : 'tracker-btn-primary'}`}
            onClick={handleAccept}
          >
            {acceptLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
