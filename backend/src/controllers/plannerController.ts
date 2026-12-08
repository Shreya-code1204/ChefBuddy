import { Request, Response } from 'express';

// ── Types ──────────────────────────────────────────────────────────────────

interface PlannerIngredient {
  name: string;
  amount: number;
  unit: string;
}

interface PlannerRecipe {
  id: number;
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
}

// ── In-memory cache (10-minute TTL) ───────────────────────────────────────

interface CacheEntry { data: PlannerRecipe[]; expiresAt: number; }
const cache = new Map<string, CacheEntry>();
const CACHE_TTL = 10 * 60 * 1000;

function cacheKey(servings: number, maxTime: number, ings: string): string {
  return `${servings}:${maxTime}:${ings.toLowerCase().split(',').map(s => s.trim()).sort().join(',')}`;
}

// ── Mock recipe database ───────────────────────────────────────────────────
// Each recipe has a "pantry" array — the ingredients it uses.
// The controller scores every recipe by how many pantry items match the query.

const MOCK_RECIPES: Array<Omit<PlannerRecipe, 'matchPercent' | 'usedIngredients' | 'missingIngredients' | 'servings'> & { pantry: string[]; baseServings: number }> = [
  {
    id: 1,
    title: 'Paneer Butter Masala',
    image: 'https://www.vegrecipesofindia.com/wp-content/uploads/2020/08/paneer-butter-masala-1.jpg',
    readyInMinutes: 35,
    baseServings: 4,
    tags: ['Vegetarian', 'Indian', 'Gluten Free'],
    summary: 'Creamy, restaurant-style paneer in a rich tomato-butter gravy. A crowd-pleasing classic that pairs beautifully with naan or rice.',
    pantry: ['paneer', 'butter', 'tomato', 'onion', 'garlic', 'cream', 'garam masala'],
    steps: [
      { number: 1, step: 'Blend tomatoes, onion, garlic and cashews into a smooth paste.' },
      { number: 2, step: 'Heat butter in a pan. Add the blended paste and cook for 10 minutes.' },
      { number: 3, step: 'Add cream, salt and garam masala. Simmer for 5 minutes.' },
      { number: 4, step: 'Add cubed paneer. Cook for 5 more minutes and serve hot.' },
    ],
    ingredients: [
      { name: 'Paneer', amount: '250 g' },
      { name: 'Butter', amount: '2 tbsp' },
      { name: 'Tomatoes', amount: '3 medium' },
      { name: 'Onion', amount: '1 large' },
      { name: 'Garlic', amount: '4 cloves' },
      { name: 'Fresh cream', amount: '3 tbsp' },
      { name: 'Garam masala', amount: '1 tsp' },
    ],
  },
  {
    id: 2,
    title: 'Curd Rice',
    image: 'https://www.vegrecipesofindia.com/wp-content/uploads/2021/07/curd-rice-1.jpg',
    readyInMinutes: 15,
    baseServings: 2,
    tags: ['Vegetarian', 'South Indian', 'Quick'],
    summary: 'A cooling, comforting South Indian classic — cooked rice mixed with creamy curd and tempered with mustard, curry leaves and chilli. Ready in 15 minutes.',
    pantry: ['curd', 'rice', 'mustard seeds', 'curry leaves', 'green chilli', 'ginger', 'salt'],
    steps: [
      { number: 1, step: 'Cook rice until soft and slightly mushy. Let it cool to room temperature.' },
      { number: 2, step: 'Mix rice with curd, salt and a little milk to loosen.' },
      { number: 3, step: 'Heat oil, splutter mustard seeds, add curry leaves and green chilli.' },
      { number: 4, step: 'Pour tempering over curd rice and mix well. Serve immediately.' },
    ],
    ingredients: [
      { name: 'Cooked rice', amount: '2 cups' },
      { name: 'Curd (yoghurt)', amount: '1 cup' },
      { name: 'Mustard seeds', amount: '½ tsp' },
      { name: 'Curry leaves', amount: '8–10 leaves' },
      { name: 'Green chilli', amount: '1' },
      { name: 'Ginger', amount: '½ inch' },
    ],
  },
  {
    id: 3,
    title: 'Palak Paneer',
    image: 'https://www.vegrecipesofindia.com/wp-content/uploads/2020/06/palak-paneer-1.jpg',
    readyInMinutes: 30,
    baseServings: 3,
    tags: ['Vegetarian', 'Indian', 'High Protein'],
    summary: 'Silky spinach gravy studded with golden paneer cubes. Nutritious, vibrant green and incredibly satisfying — a weeknight dinner hero.',
    pantry: ['paneer', 'spinach', 'onion', 'tomato', 'garlic', 'ginger', 'cream'],
    steps: [
      { number: 1, step: 'Blanch spinach for 2 minutes, drain and blend to a smooth purée.' },
      { number: 2, step: 'Sauté onion, garlic and ginger until golden.' },
      { number: 3, step: 'Add tomatoes and cook until oil separates.' },
      { number: 4, step: 'Stir in spinach purée, spices and paneer cubes. Simmer 5 minutes.' },
    ],
    ingredients: [
      { name: 'Paneer', amount: '200 g' },
      { name: 'Spinach', amount: '300 g' },
      { name: 'Onion', amount: '1 large' },
      { name: 'Tomato', amount: '1 medium' },
      { name: 'Garlic', amount: '3 cloves' },
      { name: 'Ginger', amount: '1 inch' },
      { name: 'Fresh cream', amount: '2 tbsp' },
    ],
  },
  {
    id: 4,
    title: 'Raita',
    image: 'https://www.vegrecipesofindia.com/wp-content/uploads/2014/10/boondi-raita-1.jpg',
    readyInMinutes: 10,
    baseServings: 4,
    tags: ['Vegetarian', 'Indian', 'Quick', 'No-Cook'],
    summary: 'Creamy, spiced yoghurt with cucumber and boondi. The ultimate cooling side dish ready in 10 minutes — pairs with biryani, paratha or any curry.',
    pantry: ['curd', 'cucumber', 'cumin', 'salt', 'chilli powder', 'coriander'],
    steps: [
      { number: 1, step: 'Whisk curd until smooth.' },
      { number: 2, step: 'Grate or finely chop cucumber. Squeeze out excess water.' },
      { number: 3, step: 'Mix cucumber into curd with cumin powder, salt and chilli powder.' },
      { number: 4, step: 'Garnish with coriander and serve chilled.' },
    ],
    ingredients: [
      { name: 'Curd (yoghurt)', amount: '2 cups' },
      { name: 'Cucumber', amount: '1 medium' },
      { name: 'Cumin powder', amount: '½ tsp' },
      { name: 'Chilli powder', amount: '¼ tsp' },
      { name: 'Fresh coriander', amount: 'handful' },
    ],
  },
  {
    id: 5,
    title: 'Chicken Biryani',
    image: 'https://www.vegrecipesofindia.com/wp-content/uploads/2020/05/chicken-biryani-1.jpg',
    readyInMinutes: 60,
    baseServings: 4,
    tags: ['Non-Vegetarian', 'Indian', 'Rice Dish'],
    summary: 'Fragrant basmati rice layered with spiced chicken and caramelised onions. The ultimate celebration dish that always impresses.',
    pantry: ['chicken', 'rice', 'onion', 'garlic', 'ginger', 'curd', 'saffron', 'ghee'],
    steps: [
      { number: 1, step: 'Marinate chicken in curd, spices and lemon juice for 30 minutes.' },
      { number: 2, step: 'Fry onions until golden. Add chicken and cook for 10 minutes.' },
      { number: 3, step: 'Parboil basmati rice and layer over chicken.' },
      { number: 4, step: 'Seal pot and dum cook on low heat for 20 minutes.' },
    ],
    ingredients: [
      { name: 'Chicken', amount: '500 g' },
      { name: 'Basmati rice', amount: '2 cups' },
      { name: 'Curd (yoghurt)', amount: '½ cup' },
      { name: 'Onions', amount: '3 large' },
      { name: 'Ghee', amount: '3 tbsp' },
      { name: 'Saffron', amount: 'a pinch' },
    ],
  },
  {
    id: 6,
    title: 'Masala Omelette',
    image: 'https://www.vegrecipesofindia.com/wp-content/uploads/2021/07/masala-omelette-1.jpg',
    readyInMinutes: 10,
    baseServings: 1,
    tags: ['Quick', 'Breakfast', 'High Protein'],
    summary: 'A spiced Indian-style omelette with onions, tomatoes and green chillies. Ready in 10 minutes and endlessly customisable.',
    pantry: ['egg', 'onion', 'tomato', 'green chilli', 'coriander', 'butter', 'salt'],
    steps: [
      { number: 1, step: 'Beat eggs with salt, chopped onion, tomato, chilli and coriander.' },
      { number: 2, step: 'Heat butter in a pan over medium-high heat.' },
      { number: 3, step: 'Pour in egg mixture. Cook until set, then fold and serve.' },
    ],
    ingredients: [
      { name: 'Eggs', amount: '2' },
      { name: 'Onion', amount: '¼' },
      { name: 'Tomato', amount: '¼' },
      { name: 'Green chilli', amount: '1' },
      { name: 'Butter', amount: '1 tsp' },
    ],
  },
  {
    id: 7,
    title: 'Dal Tadka',
    image: 'https://www.vegrecipesofindia.com/wp-content/uploads/2015/01/dal-tadka-1.jpg',
    readyInMinutes: 30,
    baseServings: 4,
    tags: ['Vegetarian', 'Indian', 'Gluten Free', 'High Protein'],
    summary: 'Creamy yellow lentils tempered with cumin, garlic and chilli. Comfort food at its finest — pairs perfectly with rice or roti.',
    pantry: ['lentils', 'dal', 'onion', 'tomato', 'garlic', 'cumin', 'ghee', 'turmeric'],
    steps: [
      { number: 1, step: 'Pressure-cook dal with turmeric and salt until very soft.' },
      { number: 2, step: 'Heat ghee; add cumin seeds, garlic and dried chilli.' },
      { number: 3, step: 'Add onion and tomato. Cook until soft.' },
      { number: 4, step: 'Pour tadka over dal, mix and serve hot.' },
    ],
    ingredients: [
      { name: 'Yellow dal (toor/moong)', amount: '1 cup' },
      { name: 'Onion', amount: '1 medium' },
      { name: 'Tomato', amount: '1 medium' },
      { name: 'Garlic', amount: '4 cloves' },
      { name: 'Ghee', amount: '2 tbsp' },
      { name: 'Cumin seeds', amount: '1 tsp' },
      { name: 'Turmeric', amount: '½ tsp' },
    ],
  },
  {
    id: 8,
    title: 'Pasta Aglio e Olio',
    image: 'https://www.seriouseats.com/thmb/spaghetti-aglio-e-olio-recipe-hero-2019-9e72c34a8e6c-1500x1125.jpg',
    readyInMinutes: 20,
    baseServings: 2,
    tags: ['Vegetarian', 'Italian', 'Quick'],
    summary: 'Simple Italian pasta with just garlic, olive oil, chilli and parsley. Proof that incredible flavour can come from almost nothing.',
    pantry: ['pasta', 'garlic', 'olive oil', 'chilli', 'parsley', 'parmesan'],
    steps: [
      { number: 1, step: 'Boil pasta in salted water until al dente. Reserve 1 cup pasta water.' },
      { number: 2, step: 'Heat olive oil; gently cook sliced garlic until golden.' },
      { number: 3, step: 'Add chilli flakes and toss in drained pasta with pasta water.' },
      { number: 4, step: 'Finish with parsley and parmesan.' },
    ],
    ingredients: [
      { name: 'Spaghetti', amount: '200 g' },
      { name: 'Garlic', amount: '5 cloves' },
      { name: 'Olive oil', amount: '4 tbsp' },
      { name: 'Red chilli flakes', amount: '½ tsp' },
      { name: 'Parsley', amount: 'handful' },
    ],
  },
  {
    id: 9,
    title: 'Aloo Paratha',
    image: 'https://www.vegrecipesofindia.com/wp-content/uploads/2013/09/aloo-paratha-recipe-1.jpg',
    readyInMinutes: 40,
    baseServings: 3,
    tags: ['Vegetarian', 'Indian', 'Breakfast'],
    summary: 'Flaky whole-wheat flatbreads stuffed with spiced mashed potato. A beloved Punjabi breakfast that keeps you full all morning. Serve with curd and pickle.',
    pantry: ['potato', 'wheat flour', 'onion', 'coriander', 'green chilli', 'curd', 'butter', 'ghee'],
    steps: [
      { number: 1, step: 'Knead wheat flour into a soft dough. Rest 20 minutes.' },
      { number: 2, step: 'Mix mashed potato with onion, chilli, coriander and spices.' },
      { number: 3, step: 'Stuff dough balls with filling and roll into parathas.' },
      { number: 4, step: 'Cook on a hot griddle with ghee until golden on both sides.' },
    ],
    ingredients: [
      { name: 'Whole wheat flour', amount: '2 cups' },
      { name: 'Potato (boiled & mashed)', amount: '3 medium' },
      { name: 'Onion', amount: '1 small' },
      { name: 'Green chilli', amount: '1' },
      { name: 'Ghee', amount: '2 tbsp' },
      { name: 'Curd (yoghurt)', amount: '¼ cup' },
    ],
  },
  {
    id: 10,
    title: 'Tomato Soup',
    image: 'https://www.vegrecipesofindia.com/wp-content/uploads/2015/03/tomato-soup-recipe-1.jpg',
    readyInMinutes: 20,
    baseServings: 2,
    tags: ['Vegetarian', 'Quick', 'Comfort Food'],
    summary: 'Velvety, warming tomato soup made from scratch in 20 minutes. Fresh tomatoes, a touch of cream and simple seasoning — absolute comfort in a bowl.',
    pantry: ['tomato', 'onion', 'garlic', 'butter', 'cream', 'basil', 'salt'],
    steps: [
      { number: 1, step: 'Sauté onion and garlic in butter until soft.' },
      { number: 2, step: 'Add chopped tomatoes and cook for 10 minutes.' },
      { number: 3, step: 'Blend smooth, then strain back into the pan.' },
      { number: 4, step: 'Stir in cream, season and simmer 2 minutes. Serve hot.' },
    ],
    ingredients: [
      { name: 'Tomatoes', amount: '4 large' },
      { name: 'Onion', amount: '1 medium' },
      { name: 'Garlic', amount: '2 cloves' },
      { name: 'Butter', amount: '1 tbsp' },
      { name: 'Fresh cream', amount: '2 tbsp' },
    ],
  },
  {
    id: 11,
    title: 'Egg Fried Rice',
    image: 'https://www.vegrecipesofindia.com/wp-content/uploads/2020/08/egg-fried-rice-1.jpg',
    readyInMinutes: 20,
    baseServings: 2,
    tags: ['Quick', 'Asian', 'High Protein'],
    summary: 'Restaurant-style egg fried rice made at home in 20 minutes. Smoky wok flavour with crunchy vegetables, scrambled egg and soy sauce.',
    pantry: ['egg', 'rice', 'onion', 'garlic', 'soy sauce', 'oil', 'carrot', 'capsicum'],
    steps: [
      { number: 1, step: 'Use day-old cooked rice. Break up any clumps.' },
      { number: 2, step: 'Scramble eggs in hot oil. Push to the side.' },
      { number: 3, step: 'Add garlic, onion and vegetables. Stir fry on high heat.' },
      { number: 4, step: 'Toss in rice and soy sauce. Mix everything and serve.' },
    ],
    ingredients: [
      { name: 'Cooked rice', amount: '2 cups' },
      { name: 'Eggs', amount: '2' },
      { name: 'Onion', amount: '1 small' },
      { name: 'Garlic', amount: '2 cloves' },
      { name: 'Soy sauce', amount: '2 tbsp' },
      { name: 'Mixed vegetables', amount: '½ cup' },
    ],
  },
  {
    id: 12,
    title: 'Lassi',
    image: 'https://www.vegrecipesofindia.com/wp-content/uploads/2021/05/lassi-recipe-1.jpg',
    readyInMinutes: 5,
    baseServings: 2,
    tags: ['Vegetarian', 'Indian', 'Drink', 'No-Cook'],
    summary: 'Chilled, frothy yoghurt drink blended with sugar and cardamom. The classic Indian coolant — ready in 5 minutes flat.',
    pantry: ['curd', 'sugar', 'cardamom', 'milk', 'rose water', 'ice'],
    steps: [
      { number: 1, step: 'Add curd, sugar, cardamom and milk to a blender.' },
      { number: 2, step: 'Blend for 1–2 minutes until frothy.' },
      { number: 3, step: 'Pour over ice and serve immediately.' },
    ],
    ingredients: [
      { name: 'Curd (yoghurt)', amount: '1 cup' },
      { name: 'Sugar', amount: '2 tbsp' },
      { name: 'Cardamom powder', amount: '¼ tsp' },
      { name: 'Milk', amount: '½ cup' },
      { name: 'Ice cubes', amount: '4–5' },
    ],
  },
];

// ── Matching logic ─────────────────────────────────────────────────────────

function normalise(s: string): string {
  return s.toLowerCase().trim();
}

function scoreRecipe(
  recipe: typeof MOCK_RECIPES[0],
  queryIngredients: string[]
): { used: string[]; missing: string[]; matchPercent: number } {
  if (!queryIngredients.length) {
    return { used: [], missing: recipe.pantry, matchPercent: 100 };
  }

  const used: string[] = [];
  const missing: string[] = [];

  for (const pantryItem of recipe.pantry) {
    const matched = queryIngredients.some(q =>
      normalise(pantryItem).includes(normalise(q)) ||
      normalise(q).includes(normalise(pantryItem))
    );
    if (matched) used.push(pantryItem);
    else missing.push(pantryItem);
  }

  const matchPercent = recipe.pantry.length > 0
    ? Math.round((used.length / recipe.pantry.length) * 100)
    : 100;

  return { used, missing, matchPercent };
}

function scaleAmount(amount: string, factor: number): string {
  if (factor === 1) return amount;
  return amount.replace(/([\d.½¼¾]+)/g, (match) => {
    // Handle fractions
    const fractionMap: Record<string, number> = { '½': 0.5, '¼': 0.25, '¾': 0.75 };
    const val = fractionMap[match] ?? parseFloat(match);
    if (isNaN(val)) return match;
    const scaled = Math.round(val * factor * 10) / 10;
    return String(scaled);
  });
}

// ── Controller ─────────────────────────────────────────────────────────────

export async function suggestRecipes(req: Request, res: Response): Promise<void> {
  try {
    const servingsRaw = Math.max(1, Math.min(50, Number(req.query.servings) || 1));
    const maxTime = Number(req.query.maxTime) || 60;
    const ingredientsRaw = String(req.query.ingredients || '').trim();
    const queryIngredients = ingredientsRaw
      ? ingredientsRaw.split(',').map(s => s.trim()).filter(Boolean)
      : [];

    const key = cacheKey(servingsRaw, maxTime, ingredientsRaw);
    const cached = cache.get(key);
    if (cached && cached.expiresAt > Date.now()) {
      res.json({ results: cached.data, count: cached.data.length, fromCache: true });
      return;
    }

    // Filter by time
    const timeFiltered = MOCK_RECIPES.filter(r => r.readyInMinutes <= maxTime);

    // Score by ingredient match
    const scored = timeFiltered.map(recipe => {
      const { used, missing, matchPercent } = scoreRecipe(recipe, queryIngredients);
      const scaleFactor = recipe.baseServings > 0 ? servingsRaw / recipe.baseServings : 1;

      const result: PlannerRecipe = {
        id: recipe.id,
        title: recipe.title,
        image: recipe.image,
        readyInMinutes: recipe.readyInMinutes,
        servings: servingsRaw,
        tags: recipe.tags,
        summary: recipe.summary,
        matchPercent,
        usedIngredients: used.map(name => ({ name, amount: 1, unit: '' })),
        missingIngredients: missing.map(name => ({ name, amount: 1, unit: '' })),
        steps: recipe.steps,
        ingredients: recipe.ingredients.map(ing => ({
          name: ing.name,
          amount: scaleAmount(ing.amount, scaleFactor),
        })),
      };
      return result;
    });

    // Sort: by matchPercent desc, then by time asc
    scored.sort((a, b) =>
      b.matchPercent !== a.matchPercent
        ? b.matchPercent - a.matchPercent
        : a.readyInMinutes - b.readyInMinutes
    );

    cache.set(key, { data: scored, expiresAt: Date.now() + CACHE_TTL });
    res.json({ results: scored, count: scored.length });
  } catch (err: any) {
    console.error('[plannerController] Error:', err.message);
    res.status(500).json({ error: 'Could not fetch recipes right now. Please try again.' });
  }
}
