"use client";

import { useCallback, useEffect, useRef, useState, type SetStateAction } from "react";

export function useLocalStorage<T>(key: string, initialValue: T) {
  const initialValueRef = useRef(initialValue);
  const [value, setValue] = useState(initialValue);
  const [loaded, setLoaded] = useState(false);
  const [readyToPersist, setReadyToPersist] = useState(false);
  const [error, setError] = useState("");

  const updateValue = useCallback((nextValue: SetStateAction<T>) => {
    setValue(nextValue);
    setError("");
    setReadyToPersist(true);
  }, []);

  useEffect(() => {
    let restoredValue: T | undefined;
    let hasStoredValue = false;
    let canPersist = true;
    let readError = "";
    try {
      const stored = window.localStorage.getItem(key);
      if (stored !== null) {
        restoredValue = JSON.parse(stored) as T;
        hasStoredValue = true;
      }
    } catch (cause) {
      readError = cause instanceof Error ? cause.message : "Could not read saved browser data.";
      canPersist = false;
    }
    const timer = window.setTimeout(() => {
      if (hasStoredValue) setValue(restoredValue as T);
      if (readError) setError(readError);
      setReadyToPersist(canPersist);
      setLoaded(true);
    }, 0);

    function syncFromStorage(event: StorageEvent) {
      if (event.key !== key) return;
      try {
        updateValue(event.newValue === null ? initialValueRef.current : JSON.parse(event.newValue) as T);
        setError("");
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Could not read saved browser data.");
      }
    }

    window.addEventListener("storage", syncFromStorage);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("storage", syncFromStorage);
    };
  }, [key, updateValue]);

  useEffect(() => {
    if (!loaded || !readyToPersist) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Could not save browser data.";
      const timer = window.setTimeout(() => setError(message), 0);
      return () => window.clearTimeout(timer);
    }
  }, [key, loaded, readyToPersist, value]);

  return { value, setValue: updateValue, loaded, error };
}
