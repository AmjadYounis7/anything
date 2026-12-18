import { useEffect, useRef, useState } from "react";
import type { SaveStatus } from "./playground.config";

export function usePlayground() {
  const [value, setValue] = useState("");
  const [save, setSave] = useState<SaveStatus>("idle");
  const [focused, setFocused] = useState(false);
  const [step, setStep] = useState(0);
  const timers = useRef<number[]>([]);
  const input = useRef<HTMLInputElement>(null);

  const later = (ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => clearTimers, []);

  const reachStep = (n: number) => setStep((current) => Math.max(current, n));

  function onSaved() {
    setSave("saved");
    setStep((current) => {
      if (current < 2) {
        later(1300, () => reachStep(3));
        later(2900, () => reachStep(4));
      }
      return Math.max(current, 2);
    });
  }

  function type(next: string) {
    setValue(next);
    clearTimers();
    if (!next.trim()) {
      setSave("idle");
      return;
    }
    reachStep(1);
    setSave("unsaved");
    later(900, () => {
      setSave("saving");
      later(550, onSaved);
    });
  }

  function reset() {
    clearTimers();
    setValue("");
    setSave("idle");
    setStep(0);
    input.current?.focus();
  }

  return { value, save, focused, setFocused, step, input, type, reset };
}

export type PlaygroundState = ReturnType<typeof usePlayground>;
