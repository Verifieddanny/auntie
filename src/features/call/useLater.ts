import { useCallback, useEffect, useRef } from 'react';

/** Like setTimeout, but cancelled if you leave the screen. */
export function useLater() {
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    useEffect(() => () => clearTimeout(timer.current), []);

    return useCallback((ms: number, then: () => void) => {
        clearTimeout(timer.current);
        timer.current = setTimeout(then, ms);
    }, []);
}