import { Injectable, inject } from '@angular/core';
import { check } from '@tauri-apps/plugin-updater';
import { ConfirmService } from './confirm.service';

const UPDATE_SUMMARY_MAX_LENGTH = 180;

@Injectable({ providedIn: 'root' })
export class DesktopUpdateService {
  private readonly confirm = inject(ConfirmService);
  private hasChecked = false;

  async checkForUpdatesOnStartup(): Promise<void> {
    if (this.hasChecked || !isPackagedTauriRuntime()) {
      return;
    }

    this.hasChecked = true;

    try {
      const update = await check();
      if (!update) {
        return;
      }

      const accepted = await this.confirm.confirm({
        title: 'Update Available',
        message: buildUpdatePrompt(update.version, update.body),
        acceptLabel: 'Install Update',
        rejectLabel: 'Later',
        severity: 'info',
      });

      if (!accepted) {
        console.info(
          `[Update] Desktop Tracker Suite ${update.version} is ready to install when you are.`,
        );
        return;
      }

      await update.downloadAndInstall();

      console.info(
        '[Update] The update has been installed. Restart Desktop Tracker Suite to finish applying it.',
      );
    } catch (error) {
      console.warn(
        'Desktop Tracker Suite could not complete the update check.',
        error,
      );
    }
  }
}

function isPackagedTauriRuntime() {
  return typeof window !== 'undefined' && window.location.protocol === 'tauri:';
}

function buildUpdatePrompt(version: string, body?: string): string {
  const normalizedBody = body?.trim();
  if (!normalizedBody) {
    return `Version ${version} is available. Download and install it now?`;
  }

  const truncatedBody =
    normalizedBody.length > UPDATE_SUMMARY_MAX_LENGTH
      ? `${normalizedBody.slice(0, UPDATE_SUMMARY_MAX_LENGTH - 3)}...`
      : normalizedBody;

  return `Version ${version} is available.\n\n${truncatedBody}\n\nDownload and install it now?`;
}
