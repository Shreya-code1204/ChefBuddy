export interface ValidatedRecipe {
  recipe: string;
  servings: string;
  cookTime: string;
  difficulty: string;
  ingredients: string[];
  shoppingList: string[];
  substitutions: Record<string, string>;
  steps: string[];
  tips: string[];
  warnings: string[];
}

/**
 * Validates that an object matches the strict AI recipe schema contract
 */
export function validateRecipeJSON(data: any): data is ValidatedRecipe {
  if (!data || typeof data !== 'object') {
    return false;
  }

  const requiredKeys = [
    'recipe',
    'servings',
    'cookTime',
    'difficulty',
    'ingredients',
    'shoppingList',
    'substitutions',
    'steps',
    'tips',
    'warnings'
  ];

  // 1. Check if all keys exist
  for (const key of requiredKeys) {
    if (!(key in data)) {
      console.warn(`[RecipeValidator] Missing required key: "${key}"`);
      return false;
    }
  }

  // 2. Validate types of key fields
  if (typeof data.recipe !== 'string') return false;
  if (typeof data.servings !== 'string') return false;
  if (typeof data.cookTime !== 'string') return false;
  if (typeof data.difficulty !== 'string') return false;

  // 3. Validate array fields
  const arrayFields = ['ingredients', 'shoppingList', 'steps', 'tips', 'warnings'];
  for (const field of arrayFields) {
    if (!Array.isArray(data[field])) {
      console.warn(`[RecipeValidator] Field "${field}" must be an Array.`);
      return false;
    }
    if (data[field].some((item: any) => typeof item !== 'string')) {
      console.warn(`[RecipeValidator] All items in "${field}" must be strings.`);
      return false;
    }
  }

  // 4. Validate substitutions object
  if (typeof data.substitutions !== 'object' || Array.isArray(data.substitutions)) {
    console.warn('[RecipeValidator] Field "substitutions" must be a key-value record object.');
    return false;
  }

  return true;
}
