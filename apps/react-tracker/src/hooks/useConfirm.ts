import { useState, useEffect } from 'react';

export interface ConfirmOptions {
  message: string;
  header?: string;
  acceptLabel?: string;
  rejectLabel?: string;
  severity?: 'primary' | 'danger';
  accept?: () => void;
  reject?: () => void;
}

type ConfirmListener = (options: ConfirmOptions | null) => void;
const listeners = new Set<ConfirmListener>();
let currentOptions: ConfirmOptions | null = null;

export const confirmDialog = (options: ConfirmOptions) => {
  currentOptions = options;
  listeners.forEach((listener) => listener(currentOptions));
};

export const closeConfirmDialog = () => {
  currentOptions = null;
  listeners.forEach((listener) => listener(null));
};

export const useConfirm = () => {
  const confirm = (options: ConfirmOptions) => {
    confirmDialog(options);
  };

  return { confirm };
};

export const useConfirmState = () => {
  const [options, setOptions] = useState<ConfirmOptions | null>(currentOptions);

  useEffect(() => {
    const listener: ConfirmListener = (next) => setOptions(next);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  return {
    options,
    close: closeConfirmDialog,
  };
};
