/**
 * Color-mode (theme) management.
 *
 * - User preference is stored in localStorage as 'light' | 'dark' | 'auto'.
 * - 'auto' follows the system `prefers-color-scheme` media query.
 * - The Primer ThemeProvider accepts these three values directly via the
 *   `colorMode` prop, so we just pass it through.
 */

import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

export type ColorModePreference = 'light' | 'dark' | 'auto';

const STORAGE_KEY = 'ubb.colorMode';

interface ColorModeCtx {
  preference: ColorModePreference;
  /** Resolved 'light' | 'dark' after applying system preference for 'auto'. */
  resolved: 'light' | 'dark';
  cycle: () => void;
  set: (mode: ColorModePreference) => void;
}

const Ctx = createContext<ColorModeCtx | null>(null);

function readStored(): ColorModePreference {
  if (typeof window === 'undefined') return 'auto';
  const v = window.localStorage.getItem(STORAGE_KEY);
  return v === 'light' || v === 'dark' || v === 'auto' ? v : 'auto';
}

function systemPrefersDark(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

interface Props {
  children: (mode: ColorModePreference) => ReactNode;
}

export function ColorModeProvider({ children }: Props) {
  const [preference, setPreference] = useState<ColorModePreference>(() => readStored());
  const [systemDark, setSystemDark] = useState<boolean>(() => systemPrefersDark());

  // Listen for system color-scheme changes when preference is 'auto'.
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const resolved: 'light' | 'dark' =
    preference === 'auto' ? (systemDark ? 'dark' : 'light') : preference;

  // Persist the preference and reflect the resolved mode on the document root
  // so plain CSS in styles.css can react to it.
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.dataset.theme = resolved;
    document.documentElement.style.colorScheme = resolved;
  }, [resolved]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(STORAGE_KEY, preference);
  }, [preference]);

  const set = useCallback((mode: ColorModePreference) => setPreference(mode), []);

  const cycle = useCallback(() => {
    setPreference((p) => (p === 'light' ? 'dark' : p === 'dark' ? 'auto' : 'light'));
  }, []);

  const value = useMemo<ColorModeCtx>(
    () => ({ preference, resolved, cycle, set }),
    [preference, resolved, cycle, set],
  );

  return <Ctx.Provider value={value}>{children(preference)}</Ctx.Provider>;
}

export function useColorMode(): ColorModeCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error('useColorMode must be used inside ColorModeProvider');
  return v;
}
