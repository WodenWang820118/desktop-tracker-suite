import { ref } from 'vue';

export interface ConfirmOptions {
  title: string;
  message: string;
  acceptLabel?: string;
  rejectLabel?: string;
  severity?: 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast';
}

interface ActiveConfirm {
  options: ConfirmOptions;
  resolve: (value: boolean) => void;
}

const activeConfirm = ref<ActiveConfirm | null>(null);

export function useConfirmState() {
  const accept = () => {
    activeConfirm.value?.resolve(true);
    activeConfirm.value = null;
  };

  const reject = () => {
    activeConfirm.value?.resolve(false);
    activeConfirm.value = null;
  };

  return {
    activeConfirm,
    accept,
    reject,
  };
}

export function useConfirmService() {
  const showConfirm = (options: ConfirmOptions): Promise<boolean> => {
    return new Promise((resolve) => {
      activeConfirm.value = { options, resolve };
    });
  };

  return { showConfirm };
}
