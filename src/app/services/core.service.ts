import { Injectable, signal } from '@angular/core';
import { AppSettings, defaults } from '../config';
import { BehaviorSubject, Observable } from 'rxjs';

/** Languages the UI ships translations for, and the direction each one needs. */
export const SUPPORTED_LANGUAGES: Record<string, 'ltr' | 'rtl'> = {
  en: 'ltr',
  ar: 'rtl',
};

/** localStorage key for the user's display preferences. */
const STORAGE_KEY = 'drivoo.settings';

/** Only the user's own choices are remembered; layout state (sidenav etc.) stays per session. */
const PERSISTED_KEYS = ['language', 'theme', 'activeTheme'] as const;
type PersistedSettings = Partial<Pick<AppSettings, (typeof PERSISTED_KEYS)[number]>>;

@Injectable({
  providedIn: 'root',
})
export class CoreService {
  private optionsSignal = signal<AppSettings>(this.loadSettings());
  private notify$ = new BehaviorSubject<Record<string, any>>({});

  constructor() {
    this.notify$.next(this.optionsSignal());
    this.applyDirection(this.getLanguage());
  }

  /** Defaults, overridden by whatever the user chose last time (if valid). */
  private loadSettings(): AppSettings {
    const settings: AppSettings = { ...defaults };
    try {
      const saved: PersistedSettings = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') ?? {};
      if (typeof saved.language === 'string' && saved.language in SUPPORTED_LANGUAGES) {
        settings.language = saved.language;
      }
      if (saved.theme === 'light' || saved.theme === 'dark') {
        settings.theme = saved.theme;
      }
      if (typeof saved.activeTheme === 'string' && saved.activeTheme.endsWith('_theme')) {
        settings.activeTheme = saved.activeTheme;
      }
    } catch {
      // Corrupt or unavailable storage: fall back to defaults.
    }
    settings.dir = SUPPORTED_LANGUAGES[settings.language] ?? 'ltr';
    return settings;
  }

  private saveSettings(options: AppSettings) {
    const toSave: PersistedSettings = {};
    for (const key of PERSISTED_KEYS) {
      (toSave as any)[key] = options[key];
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch {
      // Storage full or blocked (private mode): the choice just won't survive a refresh.
    }
  }

  /** Keeps `<html lang>` and `<html dir>` in sync so RTL styles and fonts apply. */
  private applyDirection(language: string) {
    const dir = SUPPORTED_LANGUAGES[language] ?? 'ltr';
    document.documentElement.setAttribute('lang', language);
    document.documentElement.setAttribute('dir', dir);
  }

  // Observable for notification updates
  get notify(): Observable<Record<string, any>> {
    return this.notify$.asObservable();
  }

  // Get the current options
  getOptions(): AppSettings {
    return this.optionsSignal();
  }

  setOptions(options: Partial<AppSettings>) {
    this.optionsSignal.update((current) => ({
      ...current,
      ...options,
    }));
    this.notify$.next(this.optionsSignal());
    this.saveSettings(this.optionsSignal());
  }

  setLanguage(lang: string) {
    const language = lang in SUPPORTED_LANGUAGES ? lang : this.getLanguage();
    this.setOptions({ language, dir: SUPPORTED_LANGUAGES[language] });
    this.applyDirection(language);
  }

  getLanguage() {
    return this.getOptions().language;
  }
}
