import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, useUser } from '@clerk/react';
import { motion, AnimatePresence } from 'framer-motion';
import { getSupabaseClient } from '../lib/supabase';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { searchRecipes, saveRecipe, unsaveRecipe, getSavedRecipeIds } from '../services/recipeService';
import {
  Mic,
  Plus,
  X,
  ChevronRight,
} from 'lucide-react';
import {
  FlameIcon,
  SearchIcon,
  ClockIcon,
  HeartIcon,
  StarPlannerIcon,
  UtensilsIcon,
  DollarIcon,
} from '../components/icons/ChefIcons';
import { Button, Card } from '../components/common';
import type { PlannerRecipe } from '../hooks/usePlannerSuggest';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000';

interface CatalogRecipe extends PlannerRecipe {
  price: string;
  difficulty: string;
  keywords: string[];
  matchedLeftovers?: string[];
  source?: string;
}

const DISH_CATALOG: CatalogRecipe[] = [
  {
    id: 101,
    title: 'Creamy Lemon Garlic Pasta',
    image: '/pasta_continue.png',
    readyInMinutes: 20,
    servings: 2,
    tags: ['Creamy', '20 Min', 'Hostel Friendly'],
    price: '$4.20/serving',
    difficulty: 'Easy',
    keywords: ['pasta', 'creamy', 'lemon', 'garlic', 'dinner in 20m', 'hostel friendly'],
    summary: 'Silky pasta tossed in a bright lemon-garlic cream sauce with parmesan and fresh herbs.',
    matchPercent: 100,
    usedIngredients: [],
    missingIngredients: [],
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
    id: 102,
    title: 'Creamy Tomato Alfredo Pasta',
    image: '/pasta_continue.png',
    readyInMinutes: 25,
    servings: 2,
    tags: ['Comfort', 'Creamy', 'Budget Meals'],
    price: '$3.80/serving',
    difficulty: 'Easy',
    keywords: ['pasta', 'alfredo', 'tomato', 'cream', 'milk', 'budget meals'],
    summary: 'Rich blush-pink pasta blending tangy tomato sauce with velvety milk, cream, and melted cheese.',
    matchPercent: 100,
    usedIngredients: [],
    missingIngredients: [],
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
    id: 103,
    title: 'Pasta Aglio e Olio',
    image: '/pasta_continue.png',
    readyInMinutes: 15,
    servings: 2,
    tags: ['Quick', '15 Min', 'Hostel Friendly', 'Budget Meals'],
    price: '$2.50/serving',
    difficulty: 'Easy',
    keywords: ['pasta', 'garlic', 'olive oil', 'quick', 'hostel friendly', 'budget meals', 'dinner in 20m'],
    summary: 'Classic Italian spaghetti coated in golden garlic-infused olive oil, chilli flakes, and parsley.',
    matchPercent: 100,
    usedIngredients: [],
    missingIngredients: [],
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
    id: 104,
    title: 'Creamy Mushroom & Spinach Pasta',
    image: '/pasta_continue.png',
    readyInMinutes: 25,
    servings: 2,
    tags: ['Vegetarian', 'Creamy'],
    price: '$4.50/serving',
    difficulty: 'Easy',
    keywords: ['pasta', 'mushroom', 'spinach', 'milk', 'cream', 'cheese'],
    summary: 'Earthy sautéed mushrooms and tender spinach folded into a silky milk-and-cream pasta sauce.',
    matchPercent: 100,
    usedIngredients: [],
    missingIngredients: [],
    ingredients: [
      { name: 'Fettuccine or Fusilli', amount: '200 g' },
      { name: 'Mushrooms, sliced', amount: '150 g' },
      { name: 'Baby spinach', amount: '2 handfuls' },
      { name: 'Milk', amount: '100 ml' },
      { name: 'Cream', amount: '80 ml' },
      { name: 'Butter', amount: '1 tbsp' },
      { name: 'Garlic', amount: '2 cloves' },
    ],
    steps: [
      { number: 1, step: 'Cook pasta until al dente and drain.' },
      { number: 2, step: 'Brown mushrooms in butter with garlic, then wilt in spinach.' },
      { number: 3, step: 'Pour in milk and cream; simmer 3 minutes and toss with pasta.' },
    ],
  },
  {
    id: 105,
    title: 'Masala Desi Pasta',
    image: '/pasta_continue.png',
    readyInMinutes: 20,
    servings: 2,
    tags: ['Indian Style', '20 Min', 'Hostel Friendly'],
    price: '$3.10/serving',
    difficulty: 'Easy',
    keywords: ['pasta', 'masala', 'onion', 'tomato', 'hostel friendly', 'dinner in 20m', 'budget meals'],
    summary: 'Comforting Indian-spiced penne sautéed with onions, tomatoes, capsicum, and melted cheese.',
    matchPercent: 100,
    usedIngredients: [],
    missingIngredients: [],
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
  {
    id: 106,
    title: 'Paneer Butter Masala',
    image: '/quinoa_bowl.png',
    readyInMinutes: 30,
    servings: 3,
    tags: ['High Protein', 'Vegetarian', 'Creamy'],
    price: '$4.80/serving',
    difficulty: 'Easy',
    keywords: ['paneer', 'i have paneer', 'butter', 'cream', 'milk', 'tomato'],
    summary: 'Soft paneer cubes simmered in a rich, mildly spiced tomato-butter and cream gravy.',
    matchPercent: 100,
    usedIngredients: [],
    missingIngredients: [],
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
    id: 107,
    title: 'Quick Paneer Bhurji',
    image: '/quinoa_bowl.png',
    readyInMinutes: 15,
    servings: 2,
    tags: ['15 Min', 'High Protein', 'Hostel Friendly'],
    price: '$3.50/serving',
    difficulty: 'Easy',
    keywords: ['paneer', 'i have paneer', 'dinner in 20m', 'hostel friendly', 'budget meals'],
    summary: 'Crumbled spiced paneer sautéed with onions, tomatoes, and green chillies in 15 minutes.',
    matchPercent: 100,
    usedIngredients: [],
    missingIngredients: [],
    ingredients: [
      { name: 'Paneer, crumbled', amount: '200 g' },
      { name: 'Onion, chopped', amount: '1 medium' },
      { name: 'Tomato, chopped', amount: '1 medium' },
      { name: 'Oil or butter', amount: '1.5 tbsp' },
      { name: 'Milk (optional splash)', amount: '2 tbsp' },
    ],
    steps: [
      { number: 1, step: 'Sauté onions and tomatoes in oil with cumin and turmeric.' },
      { number: 2, step: 'Add crumbled paneer and cook 4 minutes, adding a splash of milk for softness.' },
    ],
  },
  {
    id: 108,
    title: 'Classic Tomato Soup & Grilled Cheese',
    image: '/tomato_soup.png',
    readyInMinutes: 15,
    servings: 2,
    tags: ['Comfort', '15 Min', 'Budget Meals'],
    price: '$3.00/serving',
    difficulty: 'Easy',
    keywords: ['tomato', 'soup', 'cream', 'milk', 'cheese', 'dinner in 20m', 'budget meals'],
    summary: 'Velvety tomato soup enriched with cream and milk, paired with crisp golden grilled cheese.',
    matchPercent: 100,
    usedIngredients: [],
    missingIngredients: [],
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
  {
    id: 109,
    title: 'One-Pan Lemon Garlic Chicken',
    image: '/lemon_herb_chicken.png',
    readyInMinutes: 25,
    servings: 2,
    tags: ['High Protein', 'One Pan'],
    price: '$6.20/serving',
    difficulty: 'Medium',
    keywords: ['chicken', 'lemon', 'garlic', 'butter', 'one pan'],
    summary: 'Juicy pan-seared chicken with lemon, garlic butter, and herbs in one skillet.',
    matchPercent: 100,
    usedIngredients: [],
    missingIngredients: [],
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

const LEFTOVER_SYNONYMS: Record<string, string[]> = {
  chocolate: ['chocolate', 'cocoa', 'choco', 'nutella', 'ganache'],
  cream: ['cream', 'heavy cream', 'whipped cream', 'whipping cream', 'fresh cream', 'sour cream'],
  milk: ['milk', 'buttermilk', 'condensed milk', 'evaporated milk'],
  cheese: ['cheese', 'parmesan', 'mozzarella', 'cheddar', 'feta', 'ricotta', 'cream cheese'],
};

function getMatchedLeftovers(recipe: CatalogRecipe, leftovers: string[]): string[] {
  if (leftovers.length === 0) return [];
  const ingredientNames = recipe.ingredients.map((i) => i.name.toLowerCase());
  const titleLower = recipe.title.toLowerCase();

  return leftovers.filter((leftover) => {
    const q = leftover.toLowerCase().trim();
    if (!q) return false;
    const terms = LEFTOVER_SYNONYMS[q] ?? [q];
    return terms.some((term) => {
      if (q === 'butter' && !ingredientNames.some((n) => /\bbutter\b/.test(n)) && !/\bbutter\b/.test(titleLower)) {
        return false;
      }
      return (
        ingredientNames.some((name) => name.includes(term) || term.includes(name)) ||
        titleLower.includes(term)
      );
    });
  });
}

export const Dashboard = () => {
  const navigate = useNavigate();
  const { userId, getToken } = useAuth();
  const { user } = useUser();

  const authFlow = sessionStorage.getItem('chefbuddy_auth_flow');
  const displayName =
    user?.username ||
    user?.firstName ||
    localStorage.getItem('chefbuddy_username') ||
    user?.primaryEmailAddress?.emailAddress?.split('@')[0] ||
    'Chef';
  const greetingText =
    authFlow === 'signup'
      ? `Welcome, ${displayName}!`
      : `Welcome back, ${displayName}!`;

  // Search & Craving state
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedQuery = useDebouncedValue(searchQuery, 350);
  const [supabaseResults, setSupabaseResults] = useState<any[]>([]);
  const [onlineResults, setOnlineResults] = useState<CatalogRecipe[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Leftover pop-up & ingredients state
  const [leftoverPopupStep, setLeftoverPopupStep] = useState<'closed' | 'ask' | 'input'>('closed');
  const [leftoverIngredients, setLeftoverIngredients] = useState<string[]>([]);
  const [leftoverInput, setLeftoverInput] = useState('');

  // Recipe bookmark states
  const [bookmarkedRecipes, setBookmarkedRecipes] = useState<Record<string, boolean>>({
    quinoa: false,
    tomato: true,
    chicken: false,
  });

  const leftoverKey = leftoverIngredients.join(',');

  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    if (!trimmed) {
      setSupabaseResults([]);
      setOnlineResults([]);
      setLeftoverPopupStep('closed');
      return;
    }

    const controller = new AbortController();

    const performSearch = async () => {
      setIsSearching(true);
      const params = new URLSearchParams({ query: trimmed, number: '12' });
      if (leftoverKey) {
        params.set('ingredients', leftoverKey);
      }

      const [onlineSettled, supabaseSettled] = await Promise.allSettled([
        fetch(`${API_BASE_URL}/api/recipes/search?${params}`, { signal: controller.signal })
          .then(async (res) => {
            if (!res.ok) throw new Error(`Recipe search HTTP ${res.status}`);
            return (await res.json()) as { results?: any[] };
          }),
        (async () => {
          const token = await getToken();
          const client = getSupabaseClient(token);
          return await searchRecipes(client, trimmed);
        })(),
      ]);

      if (controller.signal.aborted) return;

      if (onlineSettled.status === 'fulfilled' && Array.isArray(onlineSettled.value.results)) {
        const mapped: CatalogRecipe[] = onlineSettled.value.results.map((r: any, idx: number) => ({
          id: r.id ?? `online-${idx}`,
          title: r.title,
          image: r.image || '',
          readyInMinutes: Number(r.readyInMinutes) || 25,
          servings: Number(r.servings) || 2,
          tags: Array.isArray(r.tags) ? r.tags : ['Online Recipe'],
          price: r.price || '$4.00/serving',
          difficulty: r.difficulty || 'Easy',
          keywords: [],
          summary: r.summary || '',
          matchPercent: typeof r.matchPercent === 'number' ? r.matchPercent : 100,
          usedIngredients: Array.isArray(r.usedIngredients) ? r.usedIngredients : [],
          missingIngredients: Array.isArray(r.missingIngredients) ? r.missingIngredients : [],
          ingredients: Array.isArray(r.ingredients) ? r.ingredients : [],
          steps: Array.isArray(r.steps) ? r.steps : [],
          matchedLeftovers: Array.isArray(r.matchedLeftovers) ? r.matchedLeftovers : [],
          source: r.source,
        }));
        setOnlineResults(mapped);
      } else {
        setOnlineResults([]);
      }

      if (supabaseSettled.status === 'fulfilled' && Array.isArray(supabaseSettled.value)) {
        setSupabaseResults(supabaseSettled.value);
      } else {
        setSupabaseResults([]);
      }

      setIsSearching(false);
    };

    performSearch();

    return () => {
      controller.abort();
    };
  }, [debouncedQuery, leftoverKey, getToken]);

  const [savedRecipeIds, setSavedRecipeIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const fetchSavedRecipes = async () => {
      if (!userId) return;
      try {
        const token = await getToken();
        const client = getSupabaseClient(token);
        const ids = await getSavedRecipeIds(client, userId);
        setSavedRecipeIds(new Set(ids.map((id) => String(id))));
      } catch (err) {
        console.error('Error fetching saved recipe IDs:', err);
      }
    };

    fetchSavedRecipes();
  }, [userId, getToken]);

  const handleToggleSaveRecipe = async (recipeId: string | number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!userId) return;

    const rIdStr = String(recipeId);
    const isCurrentlySaved = savedRecipeIds.has(rIdStr);

    try {
      const token = await getToken();
      const client = getSupabaseClient(token);

      if (isCurrentlySaved) {
        await unsaveRecipe(client, userId, rIdStr);
        setSavedRecipeIds((prev) => {
          const updated = new Set(prev);
          updated.delete(rIdStr);
          return updated;
        });
      } else {
        await saveRecipe(client, userId, rIdStr);
        setSavedRecipeIds((prev) => {
          const updated = new Set(prev);
          updated.add(rIdStr);
          return updated;
        });
      }
    } catch (err) {
      console.error('Failed to toggle save recipe:', err);
    }
  };

  const toggleBookmark = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setBookmarkedRecipes((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Combine Supabase results + curated dish catalog for the active craving
  const overallSuggestions = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    if (!q) return [];

    // Strip common conversational prefixes like "i have "
    const normalizedQ = q.replace(/^i have\s+/i, '').trim();

    const catalogMatches = DISH_CATALOG.filter((item) => {
      const tokens = normalizedQ
        .split(/\s+/)
        .map((t) => t.replace(/[^a-z0-9]/g, ''))
        .filter((t) => t.length >= 2);
      if (tokens.length === 0) return false;
      const haystack = `${item.title} ${item.keywords.join(' ')} ${item.tags.join(' ')}`.toLowerCase();
      return haystack.includes(normalizedQ) || tokens.every((t) => haystack.includes(t));
    });

    const mappedSupabase: CatalogRecipe[] = supabaseResults.map((r: any, idx: number) => ({
      id: r.id ?? 900 + idx,
      title: r.title,
      image: r.image_url || r.image || '/pasta_continue.png',
      readyInMinutes: r.ready_in_minutes || r.readyInMinutes || 25,
      servings: r.servings || 2,
      tags: Array.isArray(r.tags) ? r.tags : ['ChefBuddy'],
      price: r.price || '$4.00/serving',
      difficulty: r.difficulty || 'Easy',
      keywords: [],
      summary: r.summary || r.description || 'A delicious recipe matched to your craving.',
      matchPercent: 100,
      usedIngredients: [],
      missingIngredients: [],
      ingredients: Array.isArray(r.ingredients)
        ? r.ingredients.map((ing: any) =>
            typeof ing === 'string'
              ? { name: ing, amount: 'as needed' }
              : { name: ing.name || String(ing), amount: ing.amount || 'as needed' }
          )
        : [],
      steps: Array.isArray(r.steps)
        ? r.steps.map((s: any, i: number) =>
            typeof s === 'string' ? { number: i + 1, step: s } : { number: s.number ?? i + 1, step: s.step || String(s) }
          )
        : [],
    }));

    const seen = new Set<string>();
    const merged: CatalogRecipe[] = [];
    const fallbackList = onlineResults.length > 0 ? [] : catalogMatches;
    for (const item of [...onlineResults, ...mappedSupabase, ...fallbackList]) {
      const key = item.title.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(item);
      }
    }
    return merged;
  }, [debouncedQuery, supabaseResults, onlineResults]);

  // Filter & rank suggestions when user specifies leftover ingredients
  const displayedSuggestions = useMemo(() => {
    if (leftoverIngredients.length === 0) {
      return overallSuggestions.map((recipe) => ({
        recipe,
        matchedLeftovers: [] as string[],
      }));
    }

    const withMatches = overallSuggestions
      .map((recipe) => {
        const backendMatches = Array.isArray(recipe.matchedLeftovers) ? recipe.matchedLeftovers : [];
        const localMatches = getMatchedLeftovers(recipe, leftoverIngredients);
        const combined = Array.from(new Set([...backendMatches, ...localMatches]));
        return {
          recipe,
          matchedLeftovers: combined,
        };
      })
      .filter((entry) => entry.matchedLeftovers.length > 0)
      .sort((a, b) => b.matchedLeftovers.length - a.matchedLeftovers.length);

    return withMatches;
  }, [overallSuggestions, leftoverIngredients]);

  const handleAddLeftoverIngredient = (e?: React.FormEvent, preset?: string) => {
    if (e) e.preventDefault();
    const raw = preset ?? leftoverInput;
    const parts = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;

    setLeftoverIngredients((prev) => {
      const existingLower = new Set(prev.map((p) => p.toLowerCase()));
      const additions = parts.filter((p) => !existingLower.has(p.toLowerCase()));
      return [...prev, ...additions];
    });
    if (!preset) setLeftoverInput('');
  };

  const handleRemoveLeftoverIngredient = (ing: string) => {
    setLeftoverIngredients((prev) => prev.filter((item) => item !== ing));
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    setLeftoverPopupStep('ask');
  };

  const openRecipe = (recipe: CatalogRecipe) => {
    navigate('/recipe', { state: { recipe } });
  };

  const recipesList = [
    {
      id: 'quinoa',
      title: 'Roasted Sweet Potato Quinoa Bowl',
      image: '/quinoa_bowl.png',
      tags: ['Healthy', '30 Min'],
      price: '$4.50/serving',
      difficulty: 'Easy',
    },
    {
      id: 'tomato',
      title: 'Classic Tomato Soup & Grilled Cheese',
      image: '/tomato_soup.png',
      tags: ['Comfort', '15 Min'],
      price: '$3.00/serving',
      difficulty: '100% Match',
    },
    {
      id: 'chicken',
      title: 'One-Pan Lemon Garlic Chicken',
      image: '/lemon_herb_chicken.png',
      tags: ['High Protein', 'One Pan'],
      price: '$6.20/serving',
      difficulty: 'Medium',
    },
  ];

  return (
    <div className="space-y-10 max-w-[1200px] mx-auto select-none">

      {/* 1. Header with greeting and avatar */}
      <div className="flex justify-between items-center pb-4 border-b border-slate-100">
        <div className="space-y-1">
          <h1 className="text-headline-lg font-black text-slate-800">{greetingText}</h1>
          <p className="text-body-md text-slate-500">What do you want to cook today?</p>
        </div>
        <img
          src={
            user?.imageUrl ||
            'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100&h=100'
          }
          alt={displayName}
          className="w-10 h-10 rounded-full border border-[#E5E7EB] object-cover"
        />
      </div>

      {/* 2. Main Craving & Leftovers Search Section */}
      <div className="space-y-4">
        <form onSubmit={handleSearchSubmit} className="relative flex items-center">
          <SearchIcon className="w-[18px] h-[18px] absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            placeholder="Tell me what you're craving, or what's in your fridge..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-20 py-3 bg-[#FFFDF9] border border-[#E5DDD0] rounded-base text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#9d4300] focus:ring-2 focus:ring-[#F97316]/15 shadow-soft-sm text-sm font-medium transition-all duration-200"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setLeftoverIngredients([]);
                setLeftoverPopupStep('closed');
              }}
              className="absolute right-10 p-1 text-slate-400 hover:text-slate-600 transition cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <Mic className="w-[18px] h-[18px] absolute right-3.5 text-slate-400 cursor-pointer hover:text-slate-600 transition" strokeWidth={1.75} />
        </form>

        {/* Quick Recommendation Tags */}
        <div className="flex flex-wrap gap-2 text-xs font-semibold text-slate-500">
          {['Pasta', 'I have Paneer', 'Dinner in 20m', 'Hostel Friendly', 'Budget Meals'].map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => {
                setLeftoverIngredients([]);
                setSearchQuery(tag);
              }}
              className="px-3.5 py-1.5 rounded-full border border-slate-100 bg-white hover:bg-slate-50 transition shadow-soft-sm cursor-pointer"
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Craving Results Grid (Overall or Filtered by Leftovers) */}
        {debouncedQuery.trim() && (
          <div className="pt-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <h2 className="text-body-lg font-black text-slate-800 flex items-center gap-2">
                  <StarPlannerIcon className="w-5 h-5" />
                  {isSearching
                    ? `Searching for "${debouncedQuery.trim()}"...`
                    : leftoverIngredients.length > 0
                    ? `${displayedSuggestions.length} "${debouncedQuery.trim()}" match${displayedSuggestions.length === 1 ? '' : 'es'} with your leftovers`
                    : `${displayedSuggestions.length} suggestion${displayedSuggestions.length === 1 ? '' : 's'} for "${debouncedQuery.trim()}"`}
                </h2>
                {leftoverIngredients.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-semibold text-slate-400">Leftovers:</span>
                    {leftoverIngredients.map((ing) => (
                      <span
                        key={ing}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#FFF7ED] border border-orange-200/70 rounded-full text-xs font-semibold text-[#9d4300]"
                      >
                        {ing}
                        <button
                          type="button"
                          onClick={() => handleRemoveLeftoverIngredient(ing)}
                          className="hover:text-red-500 transition cursor-pointer"
                          aria-label={`Remove ${ing}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                    <button
                      type="button"
                      onClick={() => setLeftoverIngredients([])}
                      className="text-xs font-bold text-slate-400 hover:text-slate-700 underline ml-1 cursor-pointer"
                    >
                      Show all
                    </button>
                  </div>
                )}
              </div>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => setLeftoverPopupStep('input')}
                className="text-xs font-bold"
              >
                {leftoverIngredients.length > 0 ? 'Edit Leftovers' : 'Have Leftovers?'}
              </Button>
            </div>

            {displayedSuggestions.length === 0 && !isSearching ? (
              <Card padding="lg" className="text-center space-y-3 border border-[#E5E7EB]">
                <div className="mx-auto w-10 h-10 rounded-full bg-[#FFF7ED] flex items-center justify-center">
                  <UtensilsIcon className="w-5 h-5" />
                </div>
                <p className="text-sm font-bold text-slate-700">
                  {leftoverIngredients.length > 0
                    ? `No "${debouncedQuery.trim()}" recipes matched those exact leftovers.`
                    : `No recipes found for "${debouncedQuery.trim()}".`}
                </p>
                {leftoverIngredients.length > 0 && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setLeftoverIngredients([])}
                    className="font-bold text-xs"
                  >
                    Show All {overallSuggestions.length} Suggestions
                  </Button>
                )}
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {displayedSuggestions.map(({ recipe, matchedLeftovers }) => (
                  <Card
                    key={`${recipe.id}-${recipe.title}`}
                    padding="none"
                    hoverable
                    onClick={() => openRecipe(recipe)}
                    className="overflow-hidden border border-[#E5E7EB] shadow-soft-sm flex flex-col justify-between"
                  >
                    <div className="relative h-44 bg-slate-100 overflow-hidden shrink-0 flex items-center justify-center border-b border-slate-100/50">
                      {recipe.image && !failedImages[String(recipe.id)] ? (
                        <img
                          src={recipe.image}
                          alt={recipe.title}
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [String(recipe.id)]: true }))
                          }
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                      ) : (
                        <UtensilsIcon className="w-10 h-10" />
                      )}
                      <div className="absolute top-3 left-3 bg-white/95 backdrop-blur px-2.5 py-1 rounded-full text-[11px] font-bold text-slate-700 flex items-center gap-1 shadow-soft-sm">
                        <ClockIcon className="w-3.5 h-3.5" />
                        <span>{recipe.readyInMinutes}m</span>
                      </div>
                      <button
                        onClick={(e) => handleToggleSaveRecipe(recipe.id, e)}
                        className="absolute top-3 right-3 p-1.5 bg-white/95 backdrop-blur rounded-full transition shadow-soft-sm"
                        aria-label="Save recipe"
                      >
                        <HeartIcon className="w-4 h-4" filled={savedRecipeIds.has(String(recipe.id))} />
                      </button>
                    </div>

                    <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap gap-1.5">
                          {matchedLeftovers.length > 0 && (
                            <span className="px-2 py-0.5 bg-emerald-50 border border-emerald-200 text-[9px] font-bold uppercase tracking-wider text-emerald-700 rounded-full">
                              Uses: {matchedLeftovers.join(', ')}
                            </span>
                          )}
                          {recipe.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 bg-slate-50 border border-slate-100 text-[9px] font-bold uppercase tracking-wider text-slate-400 rounded-full"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>

                        <h4 className="font-extrabold text-sm text-slate-800 leading-snug pt-0.5">
                          {recipe.title}
                        </h4>
                        <p className="text-xs text-slate-500 line-clamp-2">{recipe.summary}</p>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-slate-50 text-[10px] font-bold text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <DollarIcon className="w-3.5 h-3.5" />
                          {recipe.price}
                        </span>
                        <span className="text-[#9d4300] bg-orange-50 px-2 py-0.5 rounded-full border border-orange-100/50">
                          {recipe.difficulty}
                        </span>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 3. Continue Cooking Section (Full Width) */}
      <div className="space-y-4">
        <h2 className="text-body-lg font-bold text-slate-800 flex items-center gap-2">
          <FlameIcon className="w-5 h-5" /> Continue Cooking
        </h2>

        <Card padding="none" className="overflow-hidden flex flex-col md:flex-row items-stretch gap-0 border border-[#E5E7EB] shadow-soft-sm">
          {/* Image */}
          <div className="relative w-full md:w-[38%] min-h-[200px] bg-slate-100 overflow-hidden shrink-0">
            <img
              src="/pasta_continue.png"
              alt="Creamy Lemon Garlic Pasta"
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4 bg-white/95 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-slate-700 flex items-center gap-1.5 shadow-soft-sm">
              <ClockIcon className="w-3.5 h-3.5" />
              <span>15m left</span>
            </div>
          </div>

          {/* Content Details */}
          <div className="flex-1 p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#F97316]">
                Step 3 of 8
              </span>
              <h3 className="text-headline-sm font-extrabold text-slate-800">
                Creamy Lemon Garlic Pasta
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed line-clamp-3">
                "Now, gradually whisk in the heavy cream and let it simmer until slightly thickened..."
              </p>
            </div>

            {/* Progress Slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-bold text-slate-400">
                <span>Progress</span>
                <span>38% Complete</span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div className="bg-[#F97316] h-full w-[38%] rounded-full" />
              </div>
            </div>

            <div className="pt-2">
              <Button
                variant="primary"
                size="md"
                onClick={() => navigate('/cooking')}
                className="font-bold text-xs bg-[#9d4300] hover:bg-[#783100] border-transparent text-white"
              >
                Resume
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* 4. Bottom Section: For You Grid */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-body-lg font-black text-slate-800 flex items-center gap-2">
            <StarPlannerIcon className="w-5 h-5" /> For You
          </h2>
          <button
            onClick={() => navigate('/planner')}
            className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-0.5 transition"
          >
            <span>View all</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recipesList.map((recipe) => {
            const isBookmarked = !!bookmarkedRecipes[recipe.id];
            return (
              <Card
                key={recipe.id}
                padding="none"
                hoverable
                onClick={() => navigate('/recipe')}
                className="overflow-hidden border border-[#E5E7EB] shadow-soft-sm flex flex-col justify-between"
              >
                <div className="relative h-44 bg-slate-100 overflow-hidden shrink-0">
                  <img
                    src={recipe.image}
                    alt={recipe.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <button
                    onClick={(e) => toggleBookmark(recipe.id, e)}
                    className="absolute top-3 right-3 p-1.5 bg-white/95 backdrop-blur rounded-full transition shadow-soft-sm"
                  >
                    <HeartIcon className="w-4 h-4" filled={isBookmarked} />
                  </button>
                </div>

                <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap gap-1.5">
                      {recipe.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 bg-slate-50 border border-slate-100 text-[9px] font-bold uppercase tracking-wider text-slate-400 rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <h4 className="font-extrabold text-sm text-slate-800 leading-snug pt-1">
                      {recipe.title}
                    </h4>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-50 text-[10px] font-bold text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <DollarIcon className="w-3.5 h-3.5" />
                      {recipe.price}
                    </span>
                    <span className="text-[#9d4300] bg-orange-50 px-2 py-0.5 rounded-full border border-orange-100/50">
                      {recipe.difficulty}
                    </span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* 5. Leftover Pop-up Modal */}
      <AnimatePresence>
        {leftoverPopupStep !== 'closed' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 12 }}
              className="bg-white border border-[#E5DDD0] rounded-3xl p-6 max-w-md w-full shadow-soft-lg space-y-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="p-2 bg-[#FFF7ED] rounded-2xl">
                    <StarPlannerIcon className="w-5 h-5" />
                  </span>
                  <div>
                    <h3 className="text-lg font-black text-slate-800">
                      {leftoverPopupStep === 'ask'
                        ? 'Want to make from leftovers?'
                        : 'What ingredients do you have left?'}
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">
                      {leftoverPopupStep === 'ask'
                        ? `We found ${overallSuggestions.length} "${debouncedQuery.trim()}" suggestions.`
                        : 'Add ingredients like milk, cream, garlic, or cheese.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setLeftoverPopupStep('closed')}
                  className="p-1.5 hover:bg-cream-200 rounded-xl transition cursor-pointer"
                  aria-label="Close"
                >
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              {leftoverPopupStep === 'ask' ? (
                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => setLeftoverPopupStep('input')}
                    className="flex-1 font-bold text-sm cursor-pointer"
                  >
                    Yes, add leftovers
                  </Button>
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => {
                      setLeftoverIngredients([]);
                      setLeftoverPopupStep('closed');
                    }}
                    className="flex-1 font-bold text-sm cursor-pointer"
                  >
                    No, show all
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <form onSubmit={(e) => handleAddLeftoverIngredient(e)} className="relative flex items-center">
                    <SearchIcon className="w-[18px] h-[18px] absolute left-3.5 pointer-events-none" />
                    <input
                      type="text"
                      autoFocus
                      placeholder="Type ingredient (e.g., milk, cream)..."
                      value={leftoverInput}
                      onChange={(e) => setLeftoverInput(e.target.value)}
                      className="w-full pl-10 pr-11 py-3 bg-[#FFFDF9] border border-[#E5DDD0] rounded-base text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#9d4300] focus:ring-2 focus:ring-[#F97316]/15 shadow-soft-sm text-sm font-medium transition-all duration-200"
                    />
                    <button
                      type="submit"
                      className="absolute right-2.5 p-1.5 text-[#9d4300] hover:bg-primary-50 rounded-full transition cursor-pointer"
                      aria-label="Add leftover ingredient"
                    >
                      <Plus className="w-4 h-4" strokeWidth={2} />
                    </button>
                  </form>

                  {/* Quick add chips */}
                  <div className="flex flex-wrap gap-1.5">
                    {['milk', 'cream', 'garlic', 'butter', 'cheese', 'tomato', 'onion'].map((preset) => {
                      const alreadyAdded = leftoverIngredients.some(
                        (item) => item.toLowerCase() === preset
                      );
                      return (
                        <button
                          key={preset}
                          type="button"
                          disabled={alreadyAdded}
                          onClick={() => handleAddLeftoverIngredient(undefined, preset)}
                          className={`px-3 py-1 rounded-full text-xs font-semibold border transition cursor-pointer ${
                            alreadyAdded
                              ? 'bg-[#FFF7ED] border-orange-200 text-[#9d4300] opacity-60 cursor-default'
                              : 'bg-white border-[#E5DDD0] text-slate-600 hover:bg-cream-50'
                          }`}
                        >
                          + {preset}
                        </button>
                      );
                    })}
                  </div>

                  {/* Added leftover chips */}
                  {leftoverIngredients.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {leftoverIngredients.map((ing) => (
                        <span
                          key={ing}
                          className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#FFF7ED] border border-orange-200 rounded-full text-xs font-semibold text-[#9d4300]"
                        >
                          {ing}
                          <button
                            type="button"
                            onClick={() => handleRemoveLeftoverIngredient(ing)}
                            className="hover:text-red-500 transition cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-3 pt-2">
                    <Button
                      variant="secondary"
                      size="md"
                      onClick={() => {
                        setLeftoverIngredients([]);
                        setLeftoverPopupStep('closed');
                      }}
                      className="flex-1 font-bold text-sm cursor-pointer"
                    >
                      Show All
                    </Button>
                    <Button
                      variant="primary"
                      size="md"
                      onClick={() => {
                        if (leftoverInput.trim()) {
                          handleAddLeftoverIngredient();
                        }
                        setLeftoverPopupStep('closed');
                      }}
                      className="flex-1 font-bold text-sm cursor-pointer"
                    >
                      Suggest Recipes
                    </Button>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
