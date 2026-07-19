import { GoogleGenerativeAI } from '@google/generative-ai';
import { ValidatedRecipe } from '../validators/recipeValidator';

const MOCK_RECIPE: ValidatedRecipe = {
  recipe: 'Golden Honey Garlic Salmon',
  servings: '1-2 people',
  cookTime: '20 mins',
  difficulty: 'Medium',
  ingredients: [
    '2 fresh Salmon fillets (skin-on preferred)',
    '3 cloves Garlic, finely minced',
    '3 tbsp Honey',
    '2 tbsp Soy sauce (low-sodium)',
    '1 tbsp Lemon juice (freshly squeezed)',
    '1 tbsp Olive oil',
    '1 pinch Salt & black pepper'
  ],
  shoppingList: [
    'Salmon fillets',
    'Fresh garlic',
    'Honey',
    'Soy sauce',
    'Lemon'
  ],
  substitutions: {
    'Honey': 'Maple syrup or brown sugar',
    'Soy sauce': 'Tamari or coconut aminos',
    'Lemon juice': 'Lime juice or white wine vinegar'
  },
  steps: [
    'Pat the salmon fillets dry with paper towels. Generously season both sides with a pinch of salt and black pepper.',
    'Heat olive oil in a skillet over medium-high heat. Once hot, place the salmon fillets skin-side down. Sear for 4-5 minutes without moving them.',
    'Flip the salmon carefully. Reduce the stove heat to medium. Add the minced garlic, soy sauce, fresh lemon juice, and honey around the salmon in the pan.',
    'Spoon the bubbling honey garlic glaze over the top of the salmon fillets continuously for 3-4 minutes, until the salmon is cooked through and flaky.'
  ],
  tips: [
    'Drying the skin helps get a much crispier sear and prevents it from sticking to the pan.',
    'Spoon the glaze over the salmon frequently during the final minutes to keep the fish moist.'
  ],
  warnings: [
    'Lower the heat to medium when adding the honey to avoid burning the glaze.',
    'Ensure salmon is cooked to an internal temperature of 145°F (63°C).'
  ]
};

export async function generateRecipe(
  ingredients: string,
  servings: string,
  time: string,
  budget: string
): Promise<ValidatedRecipe> {
  const isMock = process.env.GEMINI_MODE === 'mock' || !process.env.GEMINI_API_KEY;

  if (isMock) {
    console.log('[AIService] Running in MOCK mode. Returning valid mock recipe.');
    return MOCK_RECIPE;
  }

  try {
    console.log('[AIService] Calling Gemini API for structured recipe...');
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
    
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      generationConfig: {
        responseMimeType: 'application/json'
      }
    });

    const prompt = `You are a friendly cooking coach. Recommend a recipe fitting these user criteria:
- Ingredients: ${ingredients || 'Any'}
- Servings: ${servings || '1-2 people'}
- Cook Time: ${time || 'Under 30 mins'}
- Budget: ${budget || 'Standard ($$)'}

AI Rules Contract:
1. Act as a friendly cooking coach.
2. Ask follow-up questions only when essential.
3. NEVER invent unsafe advice (e.g. eating undercooked chicken, pouring water on grease fire). Keep safety first.
4. Return ONLY a structured JSON object matching the exact keys below. Do not wrap in markdown.

Required JSON Keys:
{
  "recipe": "Recipe name string",
  "servings": "Servings description string",
  "cookTime": "Cook duration string",
  "difficulty": "Easy, Medium, or Hard",
  "ingredients": ["array", "of", "ingredients", "with", "quantities"],
  "shoppingList": ["array", "of", "ingredients", "to", "buy"],
  "substitutions": {
    "IngredientName": "AlternativeIngredientName"
  },
  "steps": ["step-by-step", "actionable", "cooking", "instructions"],
  "tips": ["helpful", "cooking", "tips"],
  "warnings": ["safety", "warnings", "or", "common", "mistakes", "to", "avoid"]
}`;

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }]
    });

    const responseText = result.response.text();
    if (!responseText) {
      throw new Error('Empty response received from Gemini AI.');
    }

    const recipe = JSON.parse(responseText);
    return recipe;

  } catch (error: any) {
    console.error('[AIService] Error generating recipe:', error.message);
    console.log('[AIService] Falling back to structured mock recipe...');
    return MOCK_RECIPE;
  }
}
