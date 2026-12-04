import { useEffect, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';

/**
 * UI state that must survive its component being unmounted and mounted again
 * (Lecture simplifiée, 2046 launch mode, navigating away and back).
 * Values live in memory for the lifetime of the page; pass no key to opt out.
 */
const memory = new Map<string, unknown>();

export function usePersistentState<T>(
  key: string | undefined,
  initial: T
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() =>
    key !== undefined && memory.has(key) ? (memory.get(key) as T) : initial
  );

  useEffect(() => {
    if (key !== undefined) memory.set(key, value);
  }, [key, value]);

  return [value, setValue];
}
