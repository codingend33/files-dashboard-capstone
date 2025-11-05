import { useEffect, useRef } from 'react';

export function useDebounceEffect(callback: () => void, deps: any[], delay: number) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(callback, delay);

    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, deps);
}

