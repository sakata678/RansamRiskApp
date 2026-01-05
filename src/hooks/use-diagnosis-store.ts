"use client";

import { useState, useEffect, useCallback } from 'react';
import type { DiagnosisState } from '@/lib/types';

const STORE_KEY = 'ransomRiskDiagnosisState';

export function useDiagnosisStore() {
  const [state, setState] = useState<DiagnosisState | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const item = window.localStorage.getItem(STORE_KEY);
      if (item) {
        setState(JSON.parse(item));
      }
    } catch (error) {
      console.error("Failed to load state from localStorage", error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  const saveState = useCallback((newState: DiagnosisState) => {
    try {
      const stateToSave = { ...state, ...newState };
      window.localStorage.setItem(STORE_KEY, JSON.stringify(stateToSave));
      setState(stateToSave);
    } catch (error) {
      console.error("Failed to save state to localStorage", error);
    }
  }, [state]);

  const clearState = useCallback(() => {
    try {
      window.localStorage.removeItem(STORE_KEY);
      setState(null);
    } catch (error) {
      console.error("Failed to clear state from localStorage", error);
    }
  }, []);

  return { state, saveState, clearState, isLoaded };
}
