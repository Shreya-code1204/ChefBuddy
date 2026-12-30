import { useState, useEffect, useRef } from 'react';
import { useDebouncedValue } from './useDebouncedValue';

// ── Shared types (also used by AIPlanner) ─────────────────────────────────

export interface PlannerIngredient {
  name: string;
  amount: number;
  unit: string;
}

export interface PlannerRecipe {
  id: number | string;
  title: string;
  image: string;
  readyInMinutes: number;
  servings: number;
  tags: string[];
  summary: string;
  matchPercent: number;
  usedIngredients: PlannerIngredient[];
  missingIngredients: PlannerIngredient[];
  steps: { number: number; step: string }[];
  ingredients: { name: string; amount: string }[];
  source?: 'spoonacular' | 'forkify';
  sourceUrl?: string;
}

interface UsePlannerSuggestResult {
  recipes: PlannerRecipe[];
  isLoading: boolean;
  error: string | null;
  retry: () => void;
}

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000';

export function usePlannerSuggest(
  servings: number,
  maxTime: number,
  ingredients: string[]
): UsePlannerSuggestResult {
  // Debounce all three signals together via a serialised key
  const key = `${servings}:${maxTime}:${ingredients.join(',')}`;
  const debouncedKey = useDebouncedValue(key, 500);

  const [recipes, setRecipes] = useState<PlannerRecipe[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  // Keep track of the active AbortController so we can cancel stale requests
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    // Cancel any in-flight request
    if (abortRef.current) {
      abortRef.current.abort();
    }

    const [dServings, dMaxTime, dIngredients] = debouncedKey.split(':');

    const controller = new AbortController();
    abortRef.current = controller;

    const params = new URLSearchParams({
      servings: dServings,
      maxTime: dMaxTime,
    });
    if (dIngredients) {
      params.set('ingredients', dIngredients);
    }

    setIsLoading(true);
    setError(null);

    fetch(`${BASE_URL}/api/planner/suggest?${params}`, { signal: controller.signal })
      .then(async res => {
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error ?? `Server error ${res.status}`);
        }
        return res.json() as Promise<{ results: PlannerRecipe[]; count: number }>;
      })
      .then(data => {
        setRecipes(data.results ?? []);
        setIsLoading(false);
      })
      .catch(err => {
        if (err.name === 'AbortError') return; // stale request – ignore
        setError(err.message ?? 'Something went wrong.');
        setIsLoading(false);
      });

    return () => {
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedKey, retryCount]);

  return {
    recipes,
    isLoading,
    error,
    retry: () => setRetryCount(c => c + 1),
  };
}