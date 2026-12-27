import { Request, Response } from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';

// ── Types ──────────────────────────────────────────────────────────────────

export interface SearchRecipe {
  id: string | number;
  title: string;
  image: string;
  readyInMinutes: number;
  servings: number;
  tags: string[];
  summary: string;
  price: string;
  difficulty: string;
  ingredients: { name: string; amount: string }[];
  steps: { number: number; step: string }[];
  matchedLeftovers: string[];
  usedIngredients: { name: string; amount: number; unit: string }[];
  missingIngredients: { name: string; amount: number; unit: string }[];
  matchPercent: number;
  source: 'spoonacular' | 'themealdb' | 'thecocktaildb' | 'dummyjson' | 'forkify' | 'ai' | 'catalog';
}

interface CacheEntry {
  data: {
    results: SearchRecipe[];
    count: number;
    sources: string[];
    spoonacularKeyValid: boolean;
  };
  expiresAt: number;
}

const CACHE_TTL_MS = 10 * 60 * 1000;
const searchCache = new Map<string, CacheEntry>();

// ── Text & Relevance Helpers ───────────────────────────────────────────────

const STOPWORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'with', 'without', 'for', 'of', 'in', 'on', 'to',
  'my', 'me', 'i', 'have', 'want', 'make', 'recipe', 'recipes', 'how', 'easy',
  'best', 'quick', 'simple', 'homemade', 'style', 'dish', 'food', 'please', 'some',
]);

const DRINK_HINTS = [
  'soda', 'lemonade', 'nimbu', 'shikanji', 'mojito', 'mocktail', 'cocktail',
  'juice', 'shake', 'milkshake', 'smoothie', 'coffee', 'latte', 'espresso',
  'tea', 'chai', 'boba', 'matcha', 'lassi', 'cooler', 'fizz', 'punch', 'drink',
  'sharbat', 'cocoa', 'hot chocolate', 'squash', 'margarita', 'sangria',
];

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

function cleanCravingQuery(raw: string): string {
  return raw
    .trim()
    .replace(/^(i have|i want to make|i want|make me|craving|show me|give me|recipes? for)\s+/i, '')
    .trim();
}

function toSingular(word: string): string {
  const lower = word.toLowerCase().trim();
  if (lower.endsWith('ies') && lower.length > 4) return lower.slice(0, -3) + 'y';
  if (lower.endsWith('ches') || lower.endsWith('shes') || lower.endsWith('xes') || lower.endsWith('oes')) {
    return lower.slice(0, -2);
  }
  if (lower.endsWith('s') && !lower.endsWith('ss') && lower.length > 3) return lower.slice(0, -1);
  return lower;
}

function extractTokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t));
}

function tokenMatchesText(token: string, haystack: string): boolean {
  const singular = toSingular(token);
  return haystack.includes(token) || (singular !== token && haystack.includes(singular));
}

function isDrinkQuery(query: string): boolean {
  const q = query.toLowerCase();
  return DRINK_HINTS.some((hint) => new RegExp(`\\b${hint}`, 'i').test(q));
}

/**
 * Returns a relevance score (0 = irrelevant).
 * Multi-word queries require ALL significant tokens to match somewhere in the
 * candidate's title/keywords/tags so "Lemon soda" NEVER matches "Lemon Pasta".
 */
function relevanceScore(
  title: string,
  query: string,
  extraText = ''
): number {
  const q = query.toLowerCase().trim();
  if (!q) return 10;

  const titleLower = title.toLowerCase();
  const singularQ = toSingular(q);

  if (titleLower === q || titleLower === singularQ) return 100;
  if (titleLower.includes(q) || titleLower.includes(singularQ)) return 85;

  const tokens = extractTokens(q);
  if (tokens.length === 0) return 0;

  const combined = `${titleLower} ${extraText.toLowerCase()}`;

  if (tokens.every((t) => tokenMatchesText(t, titleLower))) return 70;
  if (extraText && tokens.every((t) => tokenMatchesText(t, combined))) return 55;
  if (tokens.length === 1 && tokenMatchesText(tokens[0], combined)) return 40;

  return 0;
}

const INGREDIENT_SYNONYMS: Record<string, string[]> = {
  chocolate: ['chocolate', 'cocoa', 'choco', 'nutella', 'ganache'],
  cream: ['cream', 'heavy cream', 'whipped cream', 'whipping cream', 'fresh cream', 'sour cream'],
  milk: ['milk', 'buttermilk', 'condensed milk', 'evaporated milk'],
  cheese: ['cheese', 'parmesan', 'mozzarella', 'cheddar', 'feta', 'ricotta', 'cream cheese'],
  chilli: ['chilli', 'chili', 'red pepper flakes', 'green chilli'],
  yoghurt: ['yoghurt', 'yogurt', 'curd', 'dahi'],
  curd: ['curd', 'yogurt', 'yoghurt', 'dahi'],
  lemon: ['lemon', 'lime', 'citrus', 'nimbu'],
  soda: ['soda', 'club soda', 'sparkling water', 'tonic', 'ginger ale', 'sprite'],
  mint: ['mint', 'pudina'],
  sugar: ['sugar', 'honey', 'syrup', 'jaggery', 'sweetener'],
};

function ingredientMatches(recipeIngName: string, leftover: string): boolean {
  const target = recipeIngName.toLowerCase().trim();
  const q = leftover.toLowerCase().trim();
  if (!q) return false;

  if (q === 'butter' && target.includes('buttermilk') && !/\bbutter\b/.test(target)) {
    return false;
  }

  const terms = INGREDIENT_SYNONYMS[q] ?? [q];
  return terms.some((term) => {
    if (term.length <= 3) return new RegExp(`\\b${term}\\b`, 'i').test(target);
    return target.includes(term) || q.includes(target);
  });
}

function scoreWithLeftovers(
  recipe: Omit<SearchRecipe, 'matchedLeftovers' | 'usedIngredients' | 'missingIngredients' | 'matchPercent'>,
  leftovers: string[]
): SearchRecipe {
  if (leftovers.length === 0) {
    return {
      ...recipe,
      matchedLeftovers: [],
      usedIngredients: [],
      missingIngredients: [],
      matchPercent: 100,
    };
  }

  const matchedLeftovers = leftovers.filter(
    (leftover) =>
      recipe.ingredients.some((ing) => ingredientMatches(ing.name, leftover)) ||
      ingredientMatches(recipe.title, leftover)
  );

  const usedIngredients: { name: string; amount: number; unit: string }[] = [];
  const missingIngredients: { name: string; amount: number; unit: string }[] = [];

  for (const ing of recipe.ingredients) {
    const isUsed = leftovers.some((l) => ingredientMatches(ing.name, l));
    if (isUsed) usedIngredients.push({ name: ing.name, amount: 1, unit: '' });
    else missingIngredients.push({ name: ing.name, amount: 1, unit: '' });
  }

  const matchPercent = Math.round((matchedLeftovers.length / leftovers.length) * 100);

  return {
    ...recipe,
    matchedLeftovers,
    usedIngredients,
    missingIngredients,
    matchPercent,
  };
}

function difficultyFromTime(minutes: number): string {
  if (minutes <= 25) return 'Easy';
  if (minutes <= 45) return 'Medium';
  return 'Advanced';
}

function splitInstructions(raw: string): { number: number; step: string }[] {
  if (!raw) return [];
  return raw
    .split(/\r?\n+|(?<=[.!?])\s+(?=[A-Z])/)
    .map((line) => line.replace(/^\s*(?:step\s*\d+[:.)]?|\d+[.)])\s*/i, '').trim())
    .filter((line) => line.length > 4)
    .slice(0, 12)
    .map((step, idx) => ({ number: idx + 1, step }));
}

function toTitleCase(text: string): string {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

// ── Source 1: Spoonacular ──────────────────────────────────────────────────

async function fetchFromSpoonacular(
  apiKey: string,
  query: string,
  leftovers: string[],
  limit: number
): Promise<{ recipes: SearchRecipe[]; ok: boolean }> {
  const runQuery = async (includeIngredients?: string) => {
    const params = new URLSearchParams({
      number: String(limit),
      addRecipeInformation: 'true',
      fillIngredients: 'true',
      instructionsRequired: 'true',
    });
    if (query) params.set('query', query);
    if (includeIngredients) {
      params.set('includeIngredients', includeIngredients);
      params.set('sort', 'max-used-ingredients');
    }

    const res = await fetch(`https://api.spoonacular.com/recipes/complexSearch?${params}`, {
      headers: { 'x-api-key': apiKey },
    });

    if (!res.ok) {
      console.warn(`[RecipeSearch] Spoonacular HTTP ${res.status}`);
      return { ok: false as const, results: [] as any[] };
    }

    const data = (await res.json()) as { results?: any[] };
    return { ok: true as const, results: data.results ?? [] };
  };

  try {
    let rawResults: any[] = [];
    if (leftovers.length > 0) {
      const first = await runQuery(leftovers.join(','));
      if (!first.ok) return { recipes: [], ok: false };
      rawResults = first.results;

      if (rawResults.length < 4 && query) {
        const broader = await runQuery();
        if (broader.ok) {
          const seen = new Set(rawResults.map((r) => r.id));
          rawResults = [...rawResults, ...broader.results.filter((r) => !seen.has(r.id))];
        }
      }
    } else {
      const res = await runQuery();
      if (!res.ok) return { recipes: [], ok: false };
      rawResults = res.results;
    }

    const mapped = rawResults.map((r) => {
      const minutes = Number(r.readyInMinutes) || 25;
      const tags = [
        ...(Array.isArray(r.diets) ? r.diets : []),
        ...(Array.isArray(r.dishTypes) ? r.dishTypes : []),
      ]
        .map((t: string) => t.charAt(0).toUpperCase() + t.slice(1))
        .slice(0, 3);

      const ingredients: { name: string; amount: string }[] = Array.isArray(r.extendedIngredients)
        ? r.extendedIngredients.map((ing: any) => ({
            name: ing.name || ing.originalName || 'Ingredient',
            amount: [ing.amount ? Math.round(ing.amount * 10) / 10 : '', ing.unit || ''].filter(Boolean).join(' ') || 'as needed',
          }))
        : [
            ...(Array.isArray(r.usedIngredients) ? r.usedIngredients : []),
            ...(Array.isArray(r.missedIngredients) ? r.missedIngredients : []),
          ].map((ing: any) => ({
            name: ing.name || 'Ingredient',
            amount: [ing.amount || '', ing.unit || ''].filter(Boolean).join(' ') || 'as needed',
          }));

      const steps: { number: number; step: string }[] = Array.isArray(r.analyzedInstructions?.[0]?.steps)
        ? r.analyzedInstructions[0].steps.map((s: any) => ({ number: s.number, step: s.step }))
        : [];

      const priceVal = typeof r.pricePerServing === 'number'
        ? `$${(r.pricePerServing / 100).toFixed(2)}/serving`
        : '$4.00/serving';

      return scoreWithLeftovers(
        {
          id: `sp-${r.id}`,
          title: r.title,
          image: r.image || '',
          readyInMinutes: minutes,
          servings: Number(r.servings) || 2,
          tags: tags.length ? tags : ['Online Recipe'],
          summary: r.summary ? stripHtml(r.summary).slice(0, 180) : `Delicious ${r.title} recipe.`,
          price: priceVal,
          difficulty: difficultyFromTime(minutes),
          ingredients,
          steps,
          source: 'spoonacular',
        },
        leftovers
      );
    });

    return { recipes: mapped, ok: true };
  } catch (err: any) {
    console.warn('[RecipeSearch] Spoonacular error:', err?.message);
    return { recipes: [], ok: false };
  }
}

// ── Source 2: TheMealDB (live food API, free) ──────────────────────────────

function mapMealDbMeal(meal: any, leftovers: string[]): SearchRecipe {
  const ingredients: { name: string; amount: string }[] = [];
  for (let i = 1; i <= 20; i++) {
    const name = String(meal[`strIngredient${i}`] || '').trim();
    const measure = String(meal[`strMeasure${i}`] || '').trim();
    if (name) ingredients.push({ name, amount: measure || 'as needed' });
  }

  const rawTags = String(meal.strTags || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  const tags = [meal.strCategory, meal.strArea, ...rawTags]
    .filter((t): t is string => Boolean(t))
    .slice(0, 3);

  const steps = splitInstructions(String(meal.strInstructions || ''));
  const summary = steps[0]?.step
    ? steps.slice(0, 2).map((s) => s.step).join(' ').slice(0, 180)
    : `Fresh ${meal.strMeal} recipe sourced online.`;

  const minutes = Math.max(15, Math.min(60, steps.length * 5 || 25));

  return scoreWithLeftovers(
    {
      id: `mdb-${meal.idMeal}`,
      title: meal.strMeal,
      image: meal.strMealThumb || '',
      readyInMinutes: minutes,
      servings: 2,
      tags: tags.length ? tags : ['Online Recipe'],
      summary,
      price: '$3.80/serving',
      difficulty: difficultyFromTime(minutes),
      ingredients,
      steps,
      source: 'themealdb',
    },
    leftovers
  );
}

async function fetchFromTheMealDB(query: string, leftovers: string[]): Promise<SearchRecipe[]> {
  try {
    const candidates = Array.from(new Set([query, toSingular(query)].filter(Boolean)));
    const mealMap = new Map<string, any>();

    if (candidates.length > 0) {
      await Promise.all(
        candidates.map(async (term) => {
          const res = await fetch(
            `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(term)}`
          );
          if (!res.ok) return;
          const data = (await res.json()) as { meals?: any[] | null };
          for (const meal of data.meals ?? []) {
            if (relevanceScore(meal.strMeal || '', query) > 0) {
              mealMap.set(meal.idMeal, meal);
            }
          }
        })
      );
    } else if (leftovers.length > 0) {
      const res = await fetch(
        `https://www.themealdb.com/api/json/v1/1/filter.php?i=${encodeURIComponent(leftovers[0])}`
      );
      if (res.ok) {
        const data = (await res.json()) as { meals?: { idMeal: string }[] | null };
        const subset = (data.meals ?? []).slice(0, 8);
        const hydrated = await Promise.all(
          subset.map(async (m) => {
            const detail = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${m.idMeal}`);
            if (!detail.ok) return null;
            const dJson = (await detail.json()) as { meals?: any[] | null };
            return dJson.meals?.[0] ?? null;
          })
        );
        for (const meal of hydrated) {
          if (meal) mealMap.set(meal.idMeal, meal);
        }
      }
    }

    return Array.from(mealMap.values()).map((meal) => mapMealDbMeal(meal, leftovers));
  } catch (err: any) {
    console.warn('[RecipeSearch] TheMealDB error:', err?.message);
    return [];
  }
}

// ── Source 3: TheCocktailDB (live drinks/sodas/mocktails API, free) ────────

function mapCocktailDbDrink(drink: any, leftovers: string[]): SearchRecipe {
  const ingredients: { name: string; amount: string }[] = [];
  for (let i = 1; i <= 15; i++) {
    const name = String(drink[`strIngredient${i}`] || '').trim();
    const measure = String(drink[`strMeasure${i}`] || '').trim();
    if (name) ingredients.push({ name, amount: measure || 'to taste' });
  }

  const tags = [drink.strAlcoholic, drink.strCategory, drink.strGlass]
    .filter((t): t is string => Boolean(t))
    .slice(0, 3);

  const steps = splitInstructions(String(drink.strInstructions || ''));
  const summary = steps[0]?.step
    ? steps.slice(0, 2).map((s) => s.step).join(' ').slice(0, 180)
    : `Refreshing ${drink.strDrink} recipe.`;

  return scoreWithLeftovers(
    {
      id: `cdb-${drink.idDrink}`,
      title: drink.strDrink,
      image: drink.strDrinkThumb || '',
      readyInMinutes: 5,
      servings: 1,
      tags: tags.length ? tags : ['Drink'],
      summary,
      price: '$1.50/serving',
      difficulty: 'Easy',
      ingredients,
      steps,
      source: 'thecocktaildb',
    },
    leftovers
  );
}

async function fetchFromTheCocktailDB(query: string, leftovers: string[]): Promise<SearchRecipe[]> {
  try {
    const drinkMap = new Map<string, any>();
    const searchTerms = Array.from(new Set([query, toSingular(query)].filter(Boolean)));

    if (query.toLowerCase().includes('lemon') && query.toLowerCase().includes('soda')) {
      searchTerms.push('lemonade', 'lime soda');
    }

    await Promise.all(
      searchTerms.map(async (term) => {
        const res = await fetch(
          `https://www.thecocktaildb.com/api/json/v1/1/search.php?s=${encodeURIComponent(term)}`
        );
        if (!res.ok) return;
        const data = (await res.json()) as { drinks?: any[] | null };
        for (const drink of data.drinks ?? []) {
          const isExtraTerm = term !== query && term !== toSingular(query);
          const isRelevant = isExtraTerm
            ? drink.strAlcoholic === 'Non alcoholic' || /lemon|soda|lime|fizz/i.test(drink.strDrink)
            : relevanceScore(drink.strDrink || '', query) > 0;
          if (isRelevant) {
            drinkMap.set(drink.idDrink, drink);
          }
        }
      })
    );

    return Array.from(drinkMap.values())
      .slice(0, 8)
      .map((drink) => mapCocktailDbDrink(drink, leftovers));
  } catch (err: any) {
    console.warn('[RecipeSearch] TheCocktailDB error:', err?.message);
    return [];
  }
}

// ── Source 4: DummyJSON Recipes (free real food API) ───────────────────────

async function fetchFromDummyJSON(query: string, leftovers: string[]): Promise<SearchRecipe[]> {
  try {
    const res = await fetch(`https://dummyjson.com/recipes/search?q=${encodeURIComponent(query)}`);
    if (!res.ok) return [];
    const data = (await res.json()) as { recipes?: any[] };

    return (data.recipes ?? [])
      .filter((r) => relevanceScore(r.name || '', query, (r.tags || []).join(' ')) > 0)
      .slice(0, 8)
      .map((r) => {
        const totalMin = (Number(r.prepTimeMinutes) || 10) + (Number(r.cookTimeMinutes) || 15);
        const ingredients = Array.isArray(r.ingredients)
          ? r.ingredients.map((line: string) => ({ name: line, amount: 'see title' }))
          : [];
        const steps = Array.isArray(r.instructions)
          ? r.instructions.map((s: string, idx: number) => ({ number: idx + 1, step: s }))
          : [];

        return scoreWithLeftovers(
          {
            id: `dj-${r.id}`,
            title: r.name,
            image: r.image || '',
            readyInMinutes: totalMin,
            servings: Number(r.servings) || 2,
            tags: [r.cuisine, ...(Array.isArray(r.tags) ? r.tags : [])].filter(Boolean).slice(0, 3),
            summary: `${r.cuisine || 'Classic'} ${r.name} ready in ${totalMin} minutes.`,
            price: '$4.00/serving',
            difficulty: r.difficulty || difficultyFromTime(totalMin),
            ingredients,
            steps,
            source: 'dummyjson',
          },
          leftovers
        );
      });
  } catch (err: any) {
    console.warn('[RecipeSearch] DummyJSON error:', err?.message);
    return [];
  }
}

// ── Source 5: Forkify v2 (large free recipe index, hydrated details) ────────

async function fetchFromForkify(query: string, leftovers: string[]): Promise<SearchRecipe[]> {
  try {
    const res = await fetch(
      `https://forkify-api.herokuapp.com/api/v2/recipes?search=${encodeURIComponent(query)}`
    );
    if (!res.ok) return [];
    const data = (await res.json()) as { data?: { recipes?: any[] } };
    const matched = (data.data?.recipes ?? [])
      .filter((r) => relevanceScore(r.title || '', query) > 0)
      .slice(0, 6);

    const hydrated = await Promise.all(
      matched.map(async (item) => {
        try {
          const detailRes = await fetch(`https://forkify-api.herokuapp.com/api/v2/recipes/${item.id}`);
          if (!detailRes.ok) return null;
          const d = (await detailRes.json()) as { data?: { recipe?: any } };
          return d.data?.recipe ?? null;
        } catch {
          return null;
        }
      })
    );

    return hydrated.filter(Boolean).map((r: any) => {
      const minutes = Number(r.cooking_time) || 25;
      const ingredients = Array.isArray(r.ingredients)
        ? r.ingredients.map((ing: any) => ({
            name: String(ing.description || 'Ingredient').trim(),
            amount: [ing.quantity || '', ing.unit || ''].filter(Boolean).join(' ') || 'as needed',
          }))
        : [];

      return scoreWithLeftovers(
        {
          id: `fk-${r.id}`,
          title: r.title,
          image: r.image_url || '',
          readyInMinutes: minutes,
          servings: Number(r.servings) || 2,
          tags: [r.publisher || 'Online Recipe', `${minutes} Min`].slice(0, 3),
          summary: `Community-tested ${r.title} recipe from ${r.publisher || 'online'}.`,
          price: '$3.50/serving',
          difficulty: difficultyFromTime(minutes),
          ingredients,
          steps: [
            { number: 1, step: `Gather and measure all ${ingredients.length} ingredients listed.` },
            { number: 2, step: `Combine and prepare ${r.title} according to the ingredient ratios (${minutes} min total).` },
            { number: 3, step: 'Taste, adjust seasoning or sweetness, and serve fresh.' },
          ],
          source: 'forkify',
        },
        leftovers
      );
    });
  } catch (err: any) {
    console.warn('[RecipeSearch] Forkify error:', err?.message);
    return [];
  }
}

// ── Source 6: Optional Gemini AI enrichment (any dish on earth!) ───────────

async function fetchFromGemini(
  query: string,
  leftovers: string[],
  fallbackImage: string
): Promise<SearchRecipe[]> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || process.env.GEMINI_MODE === 'mock') return [];

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      generationConfig: { responseMimeType: 'application/json' },
    });

    const leftoverText = leftovers.length > 0
      ? `Prioritize variations that use these leftover ingredients: ${leftovers.join(', ')}.`
      : '';
    const prompt = `Return ONLY a JSON array of 4 distinct, authentic variations of "${query}". ${leftoverText}
Each item MUST have:
{
  "title": "Recipe Name",
  "readyInMinutes": 15,
  "servings": 2,
  "tags": ["Tag1", "Tag2"],
  "summary": "One short appetizing sentence.",
  "price": "$2.50/serving",
  "difficulty": "Easy",
  "ingredients": [{"name": "ingredient name", "amount": "1 cup"}],
  "steps": [{"number": 1, "step": "Clear actionable instruction."}]
}`;

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
    });

    const parsed = JSON.parse(result.response.text());
    if (!Array.isArray(parsed)) return [];

    return parsed.slice(0, 6).map((r: any, idx: number) =>
      scoreWithLeftovers(
        {
          id: `ai-${query.toLowerCase().replace(/\W+/g, '-')}-${idx}`,
          title: String(r.title || `${toTitleCase(query)} Style ${idx + 1}`),
          image: fallbackImage,
          readyInMinutes: Number(r.readyInMinutes) || 20,
          servings: Number(r.servings) || 2,
          tags: Array.isArray(r.tags) ? r.tags.slice(0, 3) : ['AI Recipe'],
          summary: String(r.summary || ''),
          price: String(r.price || '$3.00/serving'),
          difficulty: String(r.difficulty || 'Easy'),
          ingredients: Array.isArray(r.ingredients) ? r.ingredients : [],
          steps: Array.isArray(r.steps) ? r.steps : [],
          source: 'ai',
        },
        leftovers
      )
    );
  } catch (err: any) {
    console.warn('[RecipeSearch] Gemini enrichment error:', err?.message);
    return [];
  }
}

// ── Wikipedia photo + summary helper (for truly rare dishes/drinks) ────────

async function fetchWikipediaFoodInfo(
  query: string
): Promise<{ title: string; image: string; extract: string } | null> {
  try {
    const searchQuery = isDrinkQuery(query) ? `${query} drink beverage` : `${query} food dish`;
    const res = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
        searchQuery
      )}&gsrlimit=4&prop=pageimages|extracts&exintro=1&explaintext=1&exchars=180&piprop=thumbnail&pithumbsize=500&format=json`,
      { headers: { 'User-Agent': 'ChefBuddy/1.0 (recipe-search)' } }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { query?: { pages?: Record<string, any> } };
    const pages = Object.values(data.query?.pages ?? {});
    const match = pages.find((p: any) => {
      const text = `${p.title || ''} ${p.extract || ''}`.toLowerCase();
      const isCulinary = /drink|beverage|soda|lemonade|cocktail|coffee|tea|dish|food|dessert|bread|soup|curry|rice|pasta|noodle|cake|sweet|snack|cuisine|recipe|waffle|pancake|fry|fried|roast|baked|cooked|served|sauce|spicy|flavor/.test(text);
      const isPerson = /dj|singer|rapper|musician|actor|actress|politician|footballer|born \d{4}/.test(text);
      return Boolean(p.thumbnail?.source) && isCulinary && !isPerson;
    });
    if (!match) return null;
    return {
      title: String(match.title || ''),
      image: String(match.thumbnail.source || ''),
      extract: String(match.extract || ''),
    };
  } catch {
    return null;
  }
}

// ── Curated Fallback Catalog (strict all-token matching!) ──────────────────

const VERIFIED_WAFFLE_IMG = 'https://www.themealdb.com/images/media/meals/0wmns51784837949.jpg';
const VERIFIED_WAFFLE_IMG_2 = 'https://www.themealdb.com/images/media/meals/h7zrys1779736460.jpg';
const VERIFIED_LEMONADE_IMG = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Lemonade_-_27682817724.jpg/500px-Lemonade_-_27682817724.jpg';
const VERIFIED_SHIKANJI_IMG = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/82/Shikanji-_served_with_pomegranate%2Cgrated_apple_and_mint.jpg/500px-Shikanji-_served_with_pomegranate%2Cgrated_apple_and_mint.jpg';

const CURATED_FALLBACK: Array<
  Omit<SearchRecipe, 'matchedLeftovers' | 'usedIngredients' | 'missingIngredients' | 'matchPercent' | 'source'> & {
    keywords: string[];
  }
> = [
  // Lemon Soda / Nimbu Soda / Shikanji
  {
    id: 'cat-lemon-soda-1',
    title: 'Classic Sweet Lemon Soda (Nimbu Soda)',
    image: VERIFIED_LEMONADE_IMG,
    readyInMinutes: 5,
    servings: 2,
    tags: ['Refreshing', '5 Min', 'Non-Alcoholic'],
    price: '$0.80/serving',
    difficulty: 'Easy',
    keywords: ['lemon soda', 'nimbu soda', 'sweet lemon soda', 'lemonade', 'fresh lime soda', 'soda', 'drink'],
    summary: 'Crisp, fizzy fresh lemon juice balanced with sugar syrup, chilled club soda, and ice.',
    ingredients: [
      { name: 'Fresh lemon juice', amount: '4 tbsp' },
      { name: 'Chilled club soda', amount: '400 ml' },
      { name: 'Sugar', amount: '3 tbsp' },
      { name: 'Ice cubes', amount: '1 cup' },
      { name: 'Lemon slices', amount: '2' },
    ],
    steps: [
      { number: 1, step: 'Dissolve sugar in 2 tablespoons warm water to make a quick syrup.' },
      { number: 2, step: 'Divide fresh lemon juice and sugar syrup into two tall glasses filled with ice.' },
      { number: 3, step: 'Top slowly with chilled club soda, stir gently once, and garnish with a lemon slice.' },
    ],
  },
  {
    id: 'cat-lemon-soda-2',
    title: 'Masala Mint Lemon Soda (Shikanji)',
    image: VERIFIED_SHIKANJI_IMG,
    readyInMinutes: 7,
    servings: 2,
    tags: ['Indian', 'Refreshing', 'Non-Alcoholic'],
    price: '$1.00/serving',
    difficulty: 'Easy',
    keywords: ['lemon soda', 'masala lemon soda', 'shikanji', 'nimbu pani', 'nimbu soda', 'mint', 'drink'],
    summary: 'Zesty Indian street-style fizzy lemon soda spiced with roasted cumin, black salt, and muddled mint.',
    ingredients: [
      { name: 'Fresh lemon juice', amount: '4 tbsp' },
      { name: 'Club soda', amount: '400 ml' },
      { name: 'Fresh mint leaves', amount: '12 leaves' },
      { name: 'Black salt (kala namak)', amount: '1/2 tsp' },
      { name: 'Roasted cumin powder', amount: '1/2 tsp' },
      { name: 'Sugar', amount: '2 tbsp' },
      { name: 'Ice cubes', amount: '1 cup' },
    ],
    steps: [
      { number: 1, step: 'Lightly muddle mint leaves with lemon juice, sugar, black salt, and cumin powder.' },
      { number: 2, step: 'Fill two glasses with ice cubes and pour in the spiced lemon mix.' },
      { number: 3, step: 'Top with chilled club soda, stir gently, and serve immediately.' },
    ],
  },
  {
    id: 'cat-lemon-soda-3',
    title: 'Salted Fresh Lime & Lemon Soda',
    image: VERIFIED_LEMONADE_IMG,
    readyInMinutes: 5,
    servings: 2,
    tags: ['Quick', 'Zero Sugar', 'Refreshing'],
    price: '$0.70/serving',
    difficulty: 'Easy',
    keywords: ['lemon soda', 'salted lemon soda', 'lime soda', 'fresh lime soda', 'zero sugar', 'drink'],
    summary: 'Thirst-quenching salty lemon and lime fizz — ultra-refreshing on a hot day.',
    ingredients: [
      { name: 'Lemon juice', amount: '3 tbsp' },
      { name: 'Lime juice', amount: '1 tbsp' },
      { name: 'Club soda', amount: '400 ml' },
      { name: 'Salt or black salt', amount: '1/2 tsp' },
      { name: 'Ice cubes', amount: '1 cup' },
    ],
    steps: [
      { number: 1, step: 'Stir salt into fresh lemon and lime juice until dissolved.' },
      { number: 2, step: 'Add ice cubes and top with sparkling club soda.' },
      { number: 3, step: 'Serve chilled with a pinch of cracked black pepper if desired.' },
    ],
  },
  {
    id: 'cat-lemon-soda-4',
    title: 'Ginger Honey Lemon Soda',
    image: VERIFIED_SHIKANJI_IMG,
    readyInMinutes: 8,
    servings: 2,
    tags: ['Immunity', 'Refreshing', 'Non-Alcoholic'],
    price: '$1.20/serving',
    difficulty: 'Easy',
    keywords: ['lemon soda', 'ginger lemon soda', 'honey lemon soda', 'lemonade', 'drink'],
    summary: 'Bright sparkling lemon soda kissed with warm ginger juice and floral honey.',
    ingredients: [
      { name: 'Fresh lemon juice', amount: '4 tbsp' },
      { name: 'Honey', amount: '2 tbsp' },
      { name: 'Fresh ginger juice', amount: '1 tsp' },
      { name: 'Club soda', amount: '400 ml' },
      { name: 'Ice cubes', amount: '1 cup' },
    ],
    steps: [
      { number: 1, step: 'Whisk lemon juice, honey, and ginger juice until smoothly blended.' },
      { number: 2, step: 'Pour over ice in tall glasses and top with chilled club soda.' },
      { number: 3, step: 'Garnish with a thin lemon wheel and mint sprig.' },
    ],
  },
  // Waffles
  {
    id: 'cat-waffle-1',
    title: 'Belgian Chocolate Waffles',
    image: VERIFIED_WAFFLE_IMG,
    readyInMinutes: 20,
    servings: 2,
    tags: ['Dessert', 'Chocolate', 'Breakfast'],
    summary: 'Crisp-edged, fluffy Belgian waffles drizzled with silky melted chocolate, butter, and whipped cream.',
    price: '$3.50/serving',
    difficulty: 'Easy',
    keywords: ['waffle', 'waffles', 'belgian waffle', 'chocolate waffle', 'dessert', 'breakfast'],
    ingredients: [
      { name: 'All-purpose flour', amount: '1.5 cups' },
      { name: 'Milk', amount: '1 cup' },
      { name: 'Melted butter', amount: '4 tbsp' },
      { name: 'Dark chocolate', amount: '100 g' },
      { name: 'Heavy cream', amount: '1/2 cup' },
      { name: 'Eggs', amount: '2' },
      { name: 'Sugar', amount: '2 tbsp' },
      { name: 'Baking powder', amount: '2 tsp' },
    ],
    steps: [
      { number: 1, step: 'Whisk flour, sugar, and baking powder in a large bowl.' },
      { number: 2, step: 'Combine milk, eggs, and melted butter; fold gently into the dry ingredients.' },
      { number: 3, step: 'Cook ladlefuls on a preheated waffle iron until deeply golden and crisp.' },
      { number: 4, step: 'Warm heavy cream with chocolate until smooth; drizzle over hot waffles and serve.' },
    ],
  },
  {
    id: 'cat-waffle-2',
    title: 'Classic Buttermilk Waffles',
    image: VERIFIED_WAFFLE_IMG_2,
    readyInMinutes: 18,
    servings: 4,
    tags: ['Breakfast', 'Classic', 'Quick'],
    summary: 'Light, golden breakfast waffles made with milk, butter, and a dollop of fresh whipped cream.',
    price: '$2.40/serving',
    difficulty: 'Easy',
    keywords: ['waffle', 'waffles', 'buttermilk waffle', 'classic waffle', 'breakfast'],
    ingredients: [
      { name: 'All-purpose flour', amount: '2 cups' },
      { name: 'Milk', amount: '1.75 cups' },
      { name: 'Butter, melted', amount: '1/2 cup' },
      { name: 'Fresh cream', amount: '1/4 cup' },
      { name: 'Eggs', amount: '2' },
      { name: 'Sugar', amount: '2 tbsp' },
      { name: 'Vanilla extract', amount: '1 tsp' },
    ],
    steps: [
      { number: 1, step: 'Preheat your waffle iron and lightly grease with butter.' },
      { number: 2, step: 'Whisk dry ingredients together; mix milk, eggs, vanilla, and melted butter separately.' },
      { number: 3, step: 'Combine both mixtures just until smooth, leaving a few small lumps.' },
      { number: 4, step: 'Bake until golden brown and top with whipped cream and butter.' },
    ],
  },
  {
    id: 'cat-waffle-3',
    title: 'Triple Chocolate Cream Waffles',
    image: VERIFIED_WAFFLE_IMG,
    readyInMinutes: 25,
    servings: 2,
    tags: ['Dessert', 'Rich', 'Chocolate'],
    summary: 'Decadent cocoa batter waffles layered with chocolate ganache, butter, and lightly sweetened cream.',
    price: '$4.20/serving',
    difficulty: 'Easy',
    keywords: ['waffle', 'waffles', 'chocolate waffle', 'cream waffle', 'dessert'],
    ingredients: [
      { name: 'Flour', amount: '1 cup' },
      { name: 'Cocoa powder', amount: '1/3 cup' },
      { name: 'Chocolate chips', amount: '1/2 cup' },
      { name: 'Milk', amount: '1 cup' },
      { name: 'Heavy cream', amount: '1/2 cup' },
      { name: 'Butter', amount: '4 tbsp' },
      { name: 'Sugar', amount: '3 tbsp' },
    ],
    steps: [
      { number: 1, step: 'Whisk flour, cocoa powder, sugar, and baking powder.' },
      { number: 2, step: 'Stir in milk, melted butter, and chocolate chips.' },
      { number: 3, step: 'Cook in waffle iron until crisp outside and tender inside.' },
      { number: 4, step: 'Whip heavy cream and layer between warm chocolate waffles.' },
    ],
  },
  {
    id: 'cat-waffle-4',
    title: 'Nutella & Whipped Cream Waffles',
    image: VERIFIED_WAFFLE_IMG_2,
    readyInMinutes: 15,
    servings: 2,
    tags: ['Quick', '15 Min', 'Dessert'],
    summary: 'Crispy golden waffles finished with warm chocolate-hazelnut spread, butter, and soft whipped cream.',
    price: '$3.20/serving',
    difficulty: 'Easy',
    keywords: ['waffle', 'waffles', 'nutella waffle', 'dinner in 20m', 'hostel friendly'],
    ingredients: [
      { name: 'Flour', amount: '1.25 cups' },
      { name: 'Milk', amount: '1 cup' },
      { name: 'Butter', amount: '3 tbsp' },
      { name: 'Whipped cream', amount: '1/2 cup' },
      { name: 'Chocolate spread', amount: '3 tbsp' },
      { name: 'Sugar', amount: '1 tbsp' },
    ],
    steps: [
      { number: 1, step: 'Whisk flour, sugar, milk, and melted butter into a pourable batter.' },
      { number: 2, step: 'Cook on a hot waffle iron for 4 minutes until golden.' },
      { number: 3, step: 'Spread generously with chocolate spread and top with whipped cream.' },
    ],
  },
  // Pasta
  {
    id: 'cat-pasta-1',
    title: 'Creamy Lemon Garlic Pasta',
    image: '/pasta_continue.png',
    readyInMinutes: 20,
    servings: 2,
    tags: ['Creamy', '20 Min', 'Hostel Friendly'],
    price: '$4.20/serving',
    difficulty: 'Easy',
    keywords: ['pasta', 'lemon pasta', 'garlic pasta', 'creamy pasta', 'dinner in 20m', 'hostel friendly'],
    summary: 'Silky pasta tossed in a bright lemon-garlic cream sauce with parmesan and fresh herbs.',
    ingredients: [
      { name: 'Spaghetti or Penne', amount: '200 g' },
      { name: 'Heavy cream', amount: '120 ml' },
      { name: 'Milk', amount: '60 ml' },
      { name: 'Butter', amount: '2 tbsp' },
      { name: 'Garlic, minced', amount: '4 cloves' },
      { name: 'Lemon juice', amount: '2 tbsp' },
      { name: 'Parmesan cheese', amount: '40 g' },
    ],
    steps: [
      { number: 1, step: 'Boil pasta in salted water until al dente; reserve 1/2 cup pasta water.' },
      { number: 2, step: 'Sauté minced garlic in butter over medium-low heat for 1 minute.' },
      { number: 3, step: 'Whisk in cream, milk, and lemon juice; simmer gently until slightly thickened.' },
      { number: 4, step: 'Toss in cooked pasta and parmesan with a splash of pasta water and serve.' },
    ],
  },
  {
    id: 'cat-pasta-2',
    title: 'Creamy Tomato Alfredo Pasta',
    image: '/pasta_continue.png',
    readyInMinutes: 25,
    servings: 2,
    tags: ['Comfort', 'Creamy', 'Budget Meals'],
    price: '$3.80/serving',
    difficulty: 'Easy',
    keywords: ['pasta', 'alfredo pasta', 'tomato pasta', 'budget meals'],
    summary: 'Rich blush-pink pasta blending tangy tomato sauce with velvety milk, cream, and melted cheese.',
    ingredients: [
      { name: 'Penne pasta', amount: '200 g' },
      { name: 'Cream', amount: '100 ml' },
      { name: 'Milk', amount: '80 ml' },
      { name: 'Tomato puree', amount: '150 ml' },
      { name: 'Butter', amount: '1 tbsp' },
      { name: 'Garlic', amount: '3 cloves' },
      { name: 'Mozzarella or cheddar', amount: '50 g' },
    ],
    steps: [
      { number: 1, step: 'Cook penne pasta in salted boiling water until tender.' },
      { number: 2, step: 'Sauté garlic in butter, then stir in tomato puree and simmer 4 minutes.' },
      { number: 3, step: 'Lower heat and whisk in cream, milk, and cheese until smooth.' },
      { number: 4, step: 'Fold in the drained pasta and season with oregano and black pepper.' },
    ],
  },
  {
    id: 'cat-pasta-3',
    title: 'Pasta Aglio e Olio',
    image: '/pasta_continue.png',
    readyInMinutes: 15,
    servings: 2,
    tags: ['Quick', '15 Min', 'Hostel Friendly'],
    price: '$2.50/serving',
    difficulty: 'Easy',
    keywords: ['pasta', 'aglio e olio', 'garlic pasta', 'hostel friendly', 'budget meals', 'dinner in 20m'],
    summary: 'Classic Italian spaghetti coated in golden garlic-infused olive oil, chilli flakes, and parsley.',
    ingredients: [
      { name: 'Spaghetti', amount: '200 g' },
      { name: 'Olive oil', amount: '4 tbsp' },
      { name: 'Garlic, thinly sliced', amount: '5 cloves' },
      { name: 'Chilli flakes', amount: '1/2 tsp' },
      { name: 'Parsley', amount: '2 tbsp' },
    ],
    steps: [
      { number: 1, step: 'Boil spaghetti in salted water until al dente, reserving 1/2 cup pasta water.' },
      { number: 2, step: 'Gently toast sliced garlic and chilli flakes in olive oil until pale gold.' },
      { number: 3, step: 'Toss pasta with garlic oil and pasta water until glossy.' },
    ],
  },
  {
    id: 'cat-pasta-4',
    title: 'Masala Desi Pasta',
    image: '/pasta_continue.png',
    readyInMinutes: 20,
    servings: 2,
    tags: ['Indian Style', '20 Min', 'Hostel Friendly'],
    price: '$3.10/serving',
    difficulty: 'Easy',
    keywords: ['pasta', 'masala pasta', 'indian pasta', 'hostel friendly', 'dinner in 20m', 'budget meals'],
    summary: 'Comforting Indian-spiced penne sautéed with onions, tomatoes, capsicum, and melted cheese.',
    ingredients: [
      { name: 'Penne pasta', amount: '200 g' },
      { name: 'Onion, chopped', amount: '1 medium' },
      { name: 'Tomatoes, chopped', amount: '2 medium' },
      { name: 'Butter or oil', amount: '2 tbsp' },
      { name: 'Cream or milk', amount: '3 tbsp' },
      { name: 'Cheese', amount: '40 g' },
    ],
    steps: [
      { number: 1, step: 'Boil penne until just tender.' },
      { number: 2, step: 'Sauté onions and tomatoes in butter with turmeric, chilli powder, and garam masala.' },
      { number: 3, step: 'Add a splash of cream or milk, toss in pasta and top with cheese.' },
    ],
  },
  // Paneer
  {
    id: 'cat-paneer-1',
    title: 'Paneer Butter Masala',
    image: '/quinoa_bowl.png',
    readyInMinutes: 30,
    servings: 3,
    tags: ['High Protein', 'Vegetarian', 'Creamy'],
    price: '$4.80/serving',
    difficulty: 'Easy',
    keywords: ['paneer', 'paneer butter masala', 'indian curry'],
    summary: 'Soft paneer cubes simmered in a rich, mildly spiced tomato-butter and cream gravy.',
    ingredients: [
      { name: 'Paneer, cubed', amount: '250 g' },
      { name: 'Butter', amount: '2 tbsp' },
      { name: 'Tomatoes', amount: '3 medium' },
      { name: 'Cream', amount: '3 tbsp' },
      { name: 'Milk', amount: '60 ml' },
      { name: 'Onion & garlic', amount: '1 onion, 3 cloves' },
    ],
    steps: [
      { number: 1, step: 'Blend sautéed onions and tomatoes into a smooth puree.' },
      { number: 2, step: 'Cook puree in butter with spices for 8 minutes.' },
      { number: 3, step: 'Stir in cream, milk, and paneer cubes; simmer 4 minutes.' },
    ],
  },
  {
    id: 'cat-paneer-2',
    title: 'Quick Paneer Bhurji',
    image: '/quinoa_bowl.png',
    readyInMinutes: 15,
    servings: 2,
    tags: ['15 Min', 'High Protein', 'Hostel Friendly'],
    price: '$3.50/serving',
    difficulty: 'Easy',
    keywords: ['paneer', 'paneer bhurji', 'dinner in 20m', 'hostel friendly', 'budget meals'],
    summary: 'Crumbled spiced paneer sautéed with onions, tomatoes, and green chillies in 15 minutes.',
    ingredients: [
      { name: 'Paneer, crumbled', amount: '200 g' },
      { name: 'Onion, chopped', amount: '1 medium' },
      { name: 'Tomato, chopped', amount: '1 medium' },
      { name: 'Oil or butter', amount: '1.5 tbsp' },
      { name: 'Milk', amount: '2 tbsp' },
    ],
    steps: [
      { number: 1, step: 'Sauté onions and tomatoes in oil with cumin and turmeric.' },
      { number: 2, step: 'Add crumbled paneer and cook 4 minutes, adding a splash of milk for softness.' },
    ],
  },
  // Soup
  {
    id: 'cat-soup-1',
    title: 'Classic Tomato Soup & Grilled Cheese',
    image: '/tomato_soup.png',
    readyInMinutes: 15,
    servings: 2,
    tags: ['Comfort', '15 Min', 'Budget Meals'],
    price: '$3.00/serving',
    difficulty: 'Easy',
    keywords: ['tomato soup', 'soup', 'grilled cheese', 'dinner in 20m', 'budget meals'],
    summary: 'Velvety tomato soup enriched with cream and milk, paired with crisp golden grilled cheese.',
    ingredients: [
      { name: 'Tomatoes', amount: '4 large' },
      { name: 'Milk', amount: '100 ml' },
      { name: 'Cream', amount: '3 tbsp' },
      { name: 'Butter', amount: '2 tbsp' },
      { name: 'Bread & cheese', amount: '4 slices, 2 slices cheese' },
    ],
    steps: [
      { number: 1, step: 'Simmer chopped tomatoes with garlic and butter, then blend smooth.' },
      { number: 2, step: 'Stir in milk and cream; serve hot with toasted cheese sandwiches.' },
    ],
  },
  // Chicken
  {
    id: 'cat-chicken-1',
    title: 'One-Pan Lemon Garlic Chicken',
    image: '/lemon_herb_chicken.png',
    readyInMinutes: 25,
    servings: 2,
    tags: ['High Protein', 'One Pan'],
    price: '$6.20/serving',
    difficulty: 'Medium',
    keywords: ['chicken', 'lemon chicken', 'garlic chicken', 'one pan'],
    summary: 'Juicy pan-seared chicken with lemon, garlic butter, and herbs in one skillet.',
    ingredients: [
      { name: 'Chicken breast or thighs', amount: '300 g' },
      { name: 'Butter', amount: '2 tbsp' },
      { name: 'Garlic', amount: '4 cloves' },
      { name: 'Lemon juice', amount: '2 tbsp' },
    ],
    steps: [
      { number: 1, step: 'Season chicken and sear in butter until golden and cooked through.' },
      { number: 2, step: 'Add garlic and lemon juice to the pan, baste, and serve.' },
    ],
  },
];

function matchCuratedCatalog(query: string, leftovers: string[]): SearchRecipe[] {
  if (!query) {
    return CURATED_FALLBACK.map(({ keywords: _kw, ...rest }) =>
      scoreWithLeftovers({ ...rest, source: 'catalog' }, leftovers)
    );
  }

  return CURATED_FALLBACK
    .filter((item) => relevanceScore(item.title, query, `${item.keywords.join(' ')} ${item.tags.join(' ')}`) > 0)
    .map(({ keywords: _kw, ...rest }) => scoreWithLeftovers({ ...rest, source: 'catalog' }, leftovers));
}

function synthesizeUniversalRecipes(
  query: string,
  leftovers: string[],
  wiki: { title: string; image: string; extract: string } | null
): SearchRecipe[] {
  const pretty = toTitleCase(query);
  const drink = isDrinkQuery(query);
  const image = wiki?.image || '';
  const slug = query.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const baseSummary = wiki?.extract
    ? wiki.extract.slice(0, 150)
    : `Homemade ${pretty} prepared simply with fresh pantry ingredients.`;

  const baseIngs = leftovers.length > 0
    ? leftovers.map((name) => ({ name: toTitleCase(name), amount: 'to taste' }))
    : drink
    ? [
        { name: pretty, amount: 'as base' },
        { name: 'Chilled water or soda', amount: '250 ml' },
        { name: 'Ice cubes', amount: '1 cup' },
      ]
    : [
        { name: `Main ingredient for ${pretty}`, amount: '2 servings' },
        { name: 'Salt & seasoning', amount: 'to taste' },
        { name: 'Oil or butter', amount: '1 tbsp' },
      ];

  const isCoffeeOrCreamDrink = /coffee|latte|espresso|shake|milkshake|smoothie|cocoa|chocolate|matcha|boba|lassi/.test(
    query.toLowerCase()
  );

  const variants = drink
    ? isCoffeeOrCreamDrink
      ? [
          { suffix: 'Classic', time: 5, tags: ['Drink', 'Quick', '5 Min'] },
          { suffix: 'Creamy Iced', time: 6, tags: ['Creamy', 'Chilled', 'Drink'] },
          { suffix: 'Vanilla', time: 6, tags: ['Cafe Style', 'Drink', 'Easy'] },
        ]
      : [
          { suffix: 'Classic', time: 5, tags: ['Drink', 'Quick', '5 Min'] },
          { suffix: 'Chilled Masala', time: 7, tags: ['Refreshing', 'Spiced', 'Drink'] },
          { suffix: 'Honey Mint', time: 6, tags: ['Light', 'Drink', 'Easy'] },
        ]
    : [
        { suffix: 'Classic Homemade', time: 25, tags: ['Classic', 'Easy'] },
        { suffix: 'Quick 15-Min', time: 15, tags: ['Quick', '15 Min'] },
        { suffix: 'Spiced Style', time: 30, tags: ['Flavorful', 'Homemade'] },
      ];

  return variants.map((v, idx) =>
    scoreWithLeftovers(
      {
        id: `uni-${slug}-${idx}`,
        title: `${v.suffix} ${pretty}`,
        image,
        readyInMinutes: v.time,
        servings: 2,
        tags: v.tags,
        summary: baseSummary,
        price: drink ? '$1.20/serving' : '$3.20/serving',
        difficulty: 'Easy',
        ingredients: baseIngs,
        steps: drink
          ? [
              { number: 1, step: `Prepare the fresh base ingredients for ${v.suffix} ${pretty}.` },
              { number: 2, step: 'Combine well with sweetener or spice, taste, and adjust balance.' },
              { number: 3, step: 'Pour over plenty of ice, garnish, and serve chilled immediately.' },
            ]
          : [
              { number: 1, step: `Prep and measure all ingredients for ${v.suffix} ${pretty}.` },
              { number: 2, step: `Cook over medium heat using your preferred aromatics and seasoning until done (${v.time} min).` },
              { number: 3, step: 'Taste, adjust seasoning, garnish, and serve warm.' },
            ],
        source: 'ai',
      },
      leftovers
    )
  );
}

// ── Main Controller ────────────────────────────────────────────────────────

export async function searchOnlineRecipes(req: Request, res: Response): Promise<void> {
  try {
    const rawQuery = String(req.query.query || '');
    const cleanedQuery = cleanCravingQuery(rawQuery);
    const rawIngredients = String(req.query.ingredients || '');
    const leftovers = rawIngredients
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const limit = Math.max(1, Math.min(20, Number(req.query.number) || 12));

    if (!cleanedQuery && leftovers.length === 0) {
      res.json({ results: [], count: 0, sources: [], spoonacularKeyValid: true });
      return;
    }

    const cacheKey = `${cleanedQuery.toLowerCase()}|${leftovers.map((s) => s.toLowerCase()).sort().join(',')}|${limit}`;
    const cached = searchCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      res.json({ ...cached.data, fromCache: true });
      return;
    }

    const merged: SearchRecipe[] = [];
    const seenTitles = new Set<string>();
    const sources: string[] = [];
    let spoonacularKeyValid = false;

    const addUnique = (items: SearchRecipe[], label: string) => {
      let added = 0;
      for (const item of items) {
        const key = item.title.toLowerCase().trim();
        if (!seenTitles.has(key)) {
          seenTitles.add(key);
          merged.push(item);
          added++;
        }
      }
      if (added > 0 && !sources.includes(label)) sources.push(label);
    };

    const drinkSearch = isDrinkQuery(cleanedQuery);

    // 1. Primary online API: Spoonacular (when key is configured & valid)
    const spoonacularKey = (process.env.SPOONACULAR_API_KEY || '').trim();
    if (spoonacularKey) {
      const sp = await fetchFromSpoonacular(spoonacularKey, cleanedQuery, leftovers, limit);
      spoonacularKeyValid = sp.ok;
      if (sp.recipes.length > 0) addUnique(sp.recipes, 'spoonacular');
    }

    // 2. Parallel live free APIs (TheMealDB, TheCocktailDB, DummyJSON, Forkify)
    if (merged.length < limit && cleanedQuery) {
      const [mdb, cdb, dj, fk] = await Promise.all([
        fetchFromTheMealDB(cleanedQuery, leftovers),
        drinkSearch ? fetchFromTheCocktailDB(cleanedQuery, leftovers) : Promise.resolve([]),
        fetchFromDummyJSON(cleanedQuery, leftovers),
        fetchFromForkify(cleanedQuery, leftovers),
      ]);

      if (drinkSearch && cdb.length > 0) addUnique(cdb, 'thecocktaildb');
      if (mdb.length > 0) addUnique(mdb, 'themealdb');
      if (dj.length > 0) addUnique(dj, 'dummyjson');
      if (fk.length > 0) addUnique(fk, 'forkify');
    } else if (merged.length < limit && !cleanedQuery && leftovers.length > 0) {
      const mdb = await fetchFromTheMealDB('', leftovers);
      if (mdb.length > 0) addUnique(mdb, 'themealdb');
    }

    // 3. Strictly-relevant curated catalog supplement (never false-matches "lemon pasta" for "lemon soda"!)
    if (merged.length < 5) {
      const curated = matchCuratedCatalog(cleanedQuery, leftovers);
      if (curated.length > 0) addUnique(curated, 'catalog');
    }

    // 4. Universal fallback for ANY dish/drink not found above (Gemini first, else Wikipedia photo + recipe cards)
    if (merged.length < 3 && cleanedQuery) {
      const wiki = await fetchWikipediaFoodInfo(cleanedQuery);
      const sampleImg = merged.find((r) => r.image)?.image || wiki?.image || '';
      const aiItems = await fetchFromGemini(cleanedQuery, leftovers, sampleImg);
      if (aiItems.length > 0) {
        addUnique(aiItems, 'ai');
      } else if (merged.length === 0) {
        addUnique(synthesizeUniversalRecipes(cleanedQuery, leftovers, wiki), 'ai');
      }
    }

    // Rank by leftover matches -> title relevance -> has image
    const sorted = merged.sort((a, b) => {
      if (leftovers.length > 0) {
        if (b.matchedLeftovers.length !== a.matchedLeftovers.length) {
          return b.matchedLeftovers.length - a.matchedLeftovers.length;
        }
        if (b.matchPercent !== a.matchPercent) {
          return b.matchPercent - a.matchPercent;
        }
      }
      const relDiff = relevanceScore(b.title, cleanedQuery) - relevanceScore(a.title, cleanedQuery);
      if (relDiff !== 0) return relDiff;
      return (b.image ? 1 : 0) - (a.image ? 1 : 0);
    });

    const trimmed = sorted.slice(0, limit);
    const payload = {
      results: trimmed,
      count: trimmed.length,
      sources,
      spoonacularKeyValid,
    };

    searchCache.set(cacheKey, { data: payload, expiresAt: Date.now() + CACHE_TTL_MS });
    res.json(payload);
  } catch (err: any) {
    console.error('[RecipeSearch] Unexpected error:', err?.message);
    res.status(500).json({ error: 'Could not search recipes right now. Please try again.' });
  }
}
