import { useCallback, useEffect, useRef, useState } from "react";

/*
 * Search box behaviour: typing only changes `input`. The value that triggers a request (`committed`) is updated
 * after `delay` ms with no typing, or at once with commitNow() (Enter / Search button). So there is never a request per keystroke.
 */
export function useDebouncedCommit(delay: number) {
  const [input, setInput] = useState("");
  const [committed, setCommitted] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = input.trim() !== committed;

  useEffect(() => {
    if (input.trim() === committed) return;
    timer.current = setTimeout(() => setCommitted(input.trim()), delay);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [input, committed, delay]);

  const commitNow = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    setCommitted(input.trim());
  }, [input]);
  const reset = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    setInput("");
    setCommitted("");
  }, []);
  return { input, setInput, committed, pending, commitNow, reset };
}
