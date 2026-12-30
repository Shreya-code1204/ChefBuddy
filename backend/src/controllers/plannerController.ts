import { Request, Response } from 'express';

// ── Types ──────────────────────────────────────────────────────────────────

interface PlannerIngredient {
  name: string;
  amount: number;
  unit: string;
}

interface PlannerRecipe {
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
  source: 'spoonacular' | 'forkify';
  sourceUrl?: string;
}

interface SpoonacularIngredient {
  id: number;
  name: string;
  amount: number;
  unit: string;
  original?: string;
}

interface SpoonacularRecipe {
  id: number;
  title: string;
  image?: string;
  readyInMinutes?: number;
  servings?: number;
  diets?: string[];
  dishTypes?: string[];
  summary?: string;
  sourceUrl?: string;
  usedIngredients?: SpoonacularIngredient[];
  missedIngredients?: SpoonacularIngredient[];
  usedIngredientCount?: number;
  missedIngredientCount?: number;
  analyzedInstructions?: { steps: { number: number; step: string }[] }[];
  extendedIngredients?: SpoonacularIngredient[];
}

interface ForkifySearchItem {
  id: string;
  title: string;
  image_url: string;
  publisher: string;
}

interface ForkifyIngredient {
  quantity: number | null;
  unit: string;
  description: string;
}

interface ForkifyRecipeDetail {
  id: string;
  title: string;
  image_url: string;
  publisher: string;
  source_url: string;
  servings: number;
  cooking_time: number | null;
  ingredients: ForkifyIngredient[];
}

// ── In-memory caches ───────────────────────────────────────────────────────

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const PLANNER_CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const FORKIFY_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes
const FORKIFY_TIMEOUT_MS = 6000; // 6 seconds
const FORKIFY_MAX_SEARCH_KEYWORDS = 3;
const FORKIFY_MAX_DETAIL_CANDIDATES = 8;
const FORKIFY_DETAIL_CONCURRENCY = 4;

const plannerCache = new Map<string, CacheEntry<PlannerRecipe[]>>();
const forkifyUrlCache = new Map<string, CacheEntry<unknown>>();

function getPlannerCacheKey(servings: number, maxTime: number, ingredients: string): string {
  return `${servings}:${maxTime}:${ingredients
    .toLowerCase()
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .sort()
    .join(',')}`;
}

function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function roundToTwo(value: number): number {
  return Math.round(value * 100) / 100;
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

// ── Spoonacular Helpers ────────────────────────────────────────────────────

function scaleSpoonacularAmount(
  amount: number,
  unit: string,
  recipeServings: number,
  requestedServings: number
): string {
  if (!amount || !recipeServings) return unit ? `${amount || ''} ${unit}`.trim() : String(amount || '');
  const scaled = roundToTwo((amount / recipeServings) * requestedServings);
  return unit ? `${scaled} ${unit}` : `${scaled}`;
}

function mapSpoonacularRecipe(r: SpoonacularRecipe, requestedServings: number): PlannerRecipe {
  const used = (r.usedIngredients ?? []).length || (r.usedIngredientCount ?? 0);
  const missed = (r.missedIngredients ?? []).length || (r.missedIngredientCount ?? 0);
  const total = used + missed;
  const matchPercent = total > 0 ? Math.round((used / total) * 100) : 100;

  const tags: string[] = [
    ...(r.diets ?? []).map((d) => d.replace(/-/g, ' ')),
    ...(r.dishTypes ?? []),
  ]
    .map((t) => t.charAt(0).toUpperCase() + t.slice(1))
    .slice(0, 4);

  const summary = r.summary
    ? stripHtml(r.summary).slice(0, 200)
    : 'A delicious recipe matched to your pantry.';

  const steps = (r.analyzedInstructions?.[0]?.steps ?? []).map((s) => ({
    number: s.number,
    step: s.step,
  }));

  const baseServings = r.servings && r.servings > 0 ? r.servings : requestedServings;

  const ingredients = (r.extendedIngredients ?? []).map((ing) => ({
    name: ing.name,
    amount: scaleSpoonacularAmount(ing.amount, ing.unit, baseServings, requestedServings),
  }));

  const usedIngredients = (r.usedIngredients ?? []).map((ing) => ({
    name: ing.name,
    amount: ing.amount,
    unit: ing.unit,
  }));

  const missingIngredients = (r.missedIngredients ?? []).map((ing) => ({
    name: ing.name,
    amount: ing.amount,
    unit: ing.unit,
  }));

  return {
    id: r.id,
    title: r.title,
    image: r.image ?? '',
    readyInMinutes: r.readyInMinutes ?? 30,
    servings: requestedServings,
    tags,
    summary,
    matchPercent,
    usedIngredients,
    missingIngredients,
    steps,
    ingredients,
    source: 'spoonacular',
    sourceUrl: r.sourceUrl,
  };
}

async function fetchSpoonacular(
  ingredientsRaw: string,
  maxTime: number,
  requestedServings: number
): Promise<{ recipes: PlannerRecipe[]; failed: boolean; quotaHit: boolean }> {
  const apiKey = (process.env.SPOONACULAR_API_KEY || '').trim();
  if (!apiKey) {
    console.log('[Planner] Spoonacular key not configured; triggering Forkify fallback.');
    return { recipes: [], failed: true, quotaHit: false };
  }

  try {
    const params = new URLSearchParams({
      maxReadyTime: String(maxTime),
      sort: 'max-used-ingredients',
      fillIngredients: 'true',
      addRecipeInformation: 'true',
      instructionsRequired: 'true',
      number: '12',
    });
    if (ingredientsRaw) {
      params.set('includeIngredients', ingredientsRaw);
    }

    const res = await fetch(`https://api.spoonacular.com/recipes/complexSearch?${params}`, {
      headers: { 'x-api-key': apiKey },
    });

    if (res.status === 402 || res.status === 429) {
      console.warn(`[Planner] Spoonacular quota exceeded (HTTP ${res.status}); falling back to Forkify.`);
      return { recipes: [], failed: true, quotaHit: true };
    }

    if (!res.ok) {
      console.warn(`[Planner] Spoonacular failed (HTTP ${res.status}); falling back to Forkify.`);
      return { recipes: [], failed: true, quotaHit: false };
    }

    const data = (await res.json()) as { results?: SpoonacularRecipe[] };
    const mapped = (data.results ?? []).map((r) => mapSpoonacularRecipe(r, requestedServings));
    return { recipes: mapped, failed: false, quotaHit: false };
  } catch (err: any) {
    console.warn('[Planner] Spoonacular request error:', err?.message);
    return { recipes: [], failed: true, quotaHit: false };
  }
}

// ── Forkify Helpers ────────────────────────────────────────────────────────

function getForkifyBaseUrl(): string {
  return (process.env.FORKIFY_BASE_URL || 'https://forkify-api.herokuapp.com/api/v2/recipes')
    .trim()
    .replace(/\/+$/, '');
}

function getForkifyApiKey(): string | null {
  const raw = (process.env.FORKIFY_API_KEY || '').trim();
  if (!raw || raw.toLowerCase() === 'your_key_here') return null;
  return raw;
}

function appendForkifyKey(url: string, apiKey: string | null): string {
  if (!apiKey) return url;
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}key=${encodeURIComponent(apiKey)}`;
}

async function fetchForkifyJson<T>(urlWithoutKey: string, apiKey: string | null): Promise<T | null> {
  const cacheKey = urlWithoutKey;
  const cached = forkifyUrlCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data as T;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FORKIFY_TIMEOUT_MS);

  try {
    const requestUrl = appendForkifyKey(urlWithoutKey, apiKey);
    const res = await fetch(requestUrl, { signal: controller.signal });
    if (!res.ok) {
      console.warn(`[Planner] Forkify HTTP ${res.status} for ${urlWithoutKey}`);
      return null;
    }

    const json = (await res.json()) as T;
    forkifyUrlCache.set(cacheKey, {
      data: json,
      expiresAt: Date.now() + FORKIFY_CACHE_TTL_MS,
    });
    return json;
  } catch (err: any) {
    const reason = err?.name === 'AbortError' ? 'timeout (6s)' : err?.message || 'unknown error';
    console.warn(`[Planner] Forkify fetch failed (${reason}) for ${urlWithoutKey}`);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function runWithConcurrency<T, R>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<R>
): Promise<R[]> {
  const results: R[] = [];
  let index = 0;

  async function next(): Promise<void> {
    while (index < items.length) {
      const current = index++;
      results[current] = await worker(items[current]);
    }
  }

  const workers = Array.from({ length: Math.min(limit, items.length) }, () => next());
  await Promise.all(workers);
  return results;
}

function mapForkifyRecipe(
  detail: ForkifyRecipeDetail,
  pantryList: string[],
  requestedServings: number
): PlannerRecipe {
  const baseServings = detail.servings && detail.servings > 0 ? detail.servings : 1;
  const scaleFactor = requestedServings / baseServings;
  const pantryLower = pantryList.map((p) => p.toLowerCase().trim()).filter(Boolean);

  const usedIngredients: PlannerIngredient[] = [];
  const missingIngredients: PlannerIngredient[] = [];
  const ingredients: { name: string; amount: string }[] = [];

  for (const ing of detail.ingredients ?? []) {
    const description = String(ing.description || '').trim();
    if (!description) continue;

    const unit = String(ing.unit || '').trim();
    const hasQuantity = typeof ing.quantity === 'number' && !Number.isNaN(ing.quantity);
    const scaledQuantity = hasQuantity ? roundToTwo((ing.quantity as number) * scaleFactor) : null;

    ingredients.push({
      name: description,
      amount: scaledQuantity !== null
        ? (unit ? `${scaledQuantity} ${unit}` : `${scaledQuantity}`)
        : unit,
    });

    const descLower = description.toLowerCase();
    const isUsed = pantryLower.length > 0 && pantryLower.some((term) => descLower.includes(term));

    const plannerIng: PlannerIngredient = {
      name: description,
      amount: scaledQuantity ?? 0,
      unit,
    };

    if (isUsed) {
      usedIngredients.push(plannerIng);
    } else {
      missingIngredients.push(plannerIng);
    }
  }

  const totalCount = usedIngredients.length + missingIngredients.length;
  const matchPercent =
    pantryLower.length === 0
      ? 100
      : totalCount > 0
      ? Math.round((usedIngredients.length / totalCount) * 100)
      : 0;

  return {
    id: detail.id,
    title: detail.title,
    image: detail.image_url || '',
    readyInMinutes: detail.cooking_time as number,
    servings: requestedServings,
    tags: detail.publisher ? [detail.publisher] : [],
    summary: detail.publisher
      ? `Recipe by ${detail.publisher}. View the full method on the original site.`
      : 'View the full method on the original recipe page.',
    matchPercent,
    usedIngredients,
    missingIngredients,
    steps: [],
    ingredients,
    source: 'forkify',
    sourceUrl: detail.source_url,
  };
}

async function fetchForkifyFallback(
  pantryList: string[],
  maxTime: number,
  requestedServings: number
): Promise<PlannerRecipe[]> {
  try {
    const baseUrl = getForkifyBaseUrl();
    const apiKey = getForkifyApiKey();

    // 1. Search up to 3 pantry ingredients individually; fall back to "chicken" if empty
    const keywords =
      pantryList.length > 0
        ? pantryList.slice(0, FORKIFY_MAX_SEARCH_KEYWORDS)
        : ['chicken'];

    const searchResponses = await Promise.all(
      keywords.map((keyword) => {
        const searchUrl = `${baseUrl}?search=${encodeURIComponent(keyword)}`;
        return fetchForkifyJson<{ data?: { recipes?: ForkifySearchItem[] } }>(searchUrl, apiKey);
      })
    );

    // Merge and dedupe candidates by id and normalized title
    const seenIds = new Set<string>();
    const seenTitles = new Set<string>();
    const mergedCandidates: ForkifySearchItem[] = [];

    for (const resp of searchResponses) {
      const list = resp?.data?.recipes ?? [];
      for (const item of list) {
        const normTitle = normalizeTitle(item.title || '');
        if (!item.id || seenIds.has(item.id) || (normTitle && seenTitles.has(normTitle))) {
          continue;
        }
        seenIds.add(item.id);
        if (normTitle) seenTitles.add(normTitle);
        mergedCandidates.push(item);
      }
    }

    // 2. Fetch details only for top 8 merged candidates with concurrency limit 4
    const topCandidates = mergedCandidates.slice(0, FORKIFY_MAX_DETAIL_CANDIDATES);
    if (topCandidates.length === 0) return [];

    const detailResponses = await runWithConcurrency(
      topCandidates,
      FORKIFY_DETAIL_CONCURRENCY,
      (candidate) => {
        const detailUrl = `${baseUrl}/${encodeURIComponent(candidate.id)}`;
        return fetchForkifyJson<{ data?: { recipe?: ForkifyRecipeDetail } }>(detailUrl, apiKey);
      }
    );

    // 3. Filter by maxTime using cooking_time; drop recipes with no cooking_time
    const mapped: PlannerRecipe[] = [];
    for (const resp of detailResponses) {
      const recipe = resp?.data?.recipe;
      if (!recipe) continue;
      if (typeof recipe.cooking_time !== 'number' || recipe.cooking_time <= 0) continue;
      if (recipe.cooking_time > maxTime) continue;

      mapped.push(mapForkifyRecipe(recipe, pantryList, requestedServings));
    }

    return mapped;
  } catch (err: any) {
    console.warn('[Planner] Forkify fallback error:', err?.message);
    return [];
  }
}

// ── Controller ─────────────────────────────────────────────────────────────

export async function suggestRecipes(req: Request, res: Response): Promise<void> {
  try {
    const servingsRaw = Number(req.query.servings) || 1;
    const servings = Math.max(1, Math.min(50, servingsRaw));
    const maxTime = Number(req.query.maxTime) || 60;
    const ingredientsRaw = String(req.query.ingredients || '').trim();
    const pantryList = ingredientsRaw
      ? ingredientsRaw.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

    const key = getPlannerCacheKey(servings, maxTime, ingredientsRaw);
    const cached = plannerCache.get(key);
    if (cached && cached.expiresAt > Date.now()) {
      console.log(
        `[Planner] Cache hit (${cached.data.length} results):`,
        cached.data.map((r) => `${r.title} [${r.source}]`).join(' | ')
      );
      res.json({ results: cached.data, count: cached.data.length, fromCache: true });
      return;
    }

    // 1. Primary source: Spoonacular
    const spoonacular = await fetchSpoonacular(ingredientsRaw, maxTime, servings);
    let combined: PlannerRecipe[] = [...spoonacular.recipes];

    // 2. Fallback trigger: < 5 results, error, or quota hit (402/429)
    const shouldCallForkify =
      spoonacular.failed || spoonacular.quotaHit || spoonacular.recipes.length < 5;

    if (shouldCallForkify) {
      const forkifyRecipes = await fetchForkifyFallback(pantryList, maxTime, servings);
      combined = [...combined, ...forkifyRecipes];
    }

    // 3. Dedupe by normalized title (prefer Spoonacular because it appears first)
    const seenTitles = new Set<string>();
    const deduped: PlannerRecipe[] = [];
    for (const recipe of combined) {
      const normTitle = normalizeTitle(recipe.title);
      if (seenTitles.has(normTitle)) continue;
      seenTitles.add(normTitle);
      deduped.push(recipe);
    }

    // 4. Sort by matchPercent descending
    deduped.sort((a, b) => b.matchPercent - a.matchPercent);

    // Log which source supplied each result (no secrets)
    console.log(
      `[Planner] Returning ${deduped.length} result(s):`,
      deduped.length > 0
        ? deduped.map((r) => `${r.title} [${r.source}]`).join(' | ')
        : 'none'
    );

    if (deduped.length > 0) {
      plannerCache.set(key, {
        data: deduped,
        expiresAt: Date.now() + PLANNER_CACHE_TTL_MS,
      });
    }

    res.json({ results: deduped, count: deduped.length });
  } catch (err: any) {
    console.error('[Planner] Unexpected error:', err?.message);
    res.status(500).json({ error: 'Could not fetch recipes right now. Please try again.' });
  }
}
