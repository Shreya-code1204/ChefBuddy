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

export async function generatePanicAdvice(
  problem: string,
  currentStepText: string
): Promise<string[]> {
  const isMock = process.env.GEMINI_MODE === 'mock' || !process.env.GEMINI_API_KEY;

  if (isMock) {
    console.log('[AIService] Running in MOCK mode. Returning static fallback advice for:', problem);
    return getFallbackPanicAdvice(problem);
  }

  try {
    console.log('[AIService] Calling Gemini API for panic recovery advice...');
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      generationConfig: {
        responseMimeType: 'application/json'
      }
    });

    const prompt = `You are a professional chef assisting a home cook who is in PANIC.
They have hit a roadblock or emergency during cooking.

User's kitchen emergency: "${problem}"
Current active step in recipe: "${currentStepText}"

Provide 3 to 5 immediate, short, actionable, and safety-first recovery instructions.
Safety is paramount. Do NOT suggest anything unsafe (e.g. putting water on grease fire, eating raw meats). If the food is unsalvageable or dangerous, state that clearly and suggest throwing it out.

Return ONLY a JSON array of strings. Do not wrap in markdown.
Example format:
[
  "Turn off the burner immediately to stop further cooking.",
  "Move the pan to a cold stove eye or heat-resistant trivet.",
  "Do not scrape the bottom of the pan to avoid mixing burnt flavors into the good food."
]`;

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }]
    });

    const responseText = result.response.text();
    if (!responseText) {
      throw new Error('Empty response received from Gemini AI.');
    }

    const advice = JSON.parse(responseText);
    return Array.isArray(advice) ? advice : [advice.toString()];
  } catch (error: any) {
    console.error('[AIService] Error generating panic advice:', error.message);
    return getFallbackPanicAdvice(problem);
  }
}

function getFallbackPanicAdvice(problem: string): string[] {
  const query = problem.toLowerCase();

  if (query.includes('grease') || query.includes('fire') || query.includes('flame')) {
    return [
      "🚨 DO NOT USE WATER! Water will cause a grease fire to explode.",
      "Immediately turn off the stove burner.",
      "Cover the pan with a metal lid or flat baking sheet to suffocate the fire.",
      "Douse the flames with a large amount of baking soda or salt if a lid is unavailable.",
      "If the fire does not stop or spreads, evacuate immediately and call emergency services."
    ];
  }

  if (query.includes('boil') || query.includes('over') || query.includes('spill')) {
    return [
      "Lift the pot off the active hot burner immediately.",
      "Turn off the stove heat.",
      "Lay a clean wooden spoon flat across the top of the pot to pop rising bubbles.",
      "Blow gently on the foam or stir the liquid to lower the temperature."
    ];
  }

  if (query.includes('burn') || query.includes('smoke') || query.includes('scorched')) {
    return [
      "Turn off the stove and remove the pan from the hot eye immediately.",
      "Do NOT scrap or stir! Scraping the burnt bottom will ruin the rest of the food.",
      "Gently transfer the unburnt top portion of the food to a clean dish.",
      "Open windows and turn on the range hood fan to clear out the smoke."
    ];
  }

  if (query.includes('cut') || query.includes('blood') || query.includes('bleed') || query.includes('injury')) {
    return [
      "Apply firm, direct pressure to the wound with a clean cloth or towel.",
      "Elevate your hand or finger above heart level to reduce blood flow.",
      "Clean with mild soap and water once bleeding stops.",
      "Apply an antibacterial ointment and wrap securely with a sterile bandage.",
      "If the cut is deep or bleeding doesn't stop, seek professional medical attention immediately."
    ];
  }

  if (query.includes('salty') || query.includes('salt')) {
    return [
      "Add a splash of liquid (water, broth, or unsalted sauce) to dilute the saltiness.",
      "Add a starch like potato chunks, rice, or pasta to help absorb excess salt.",
      "Balance the flavor by adding a touch of acid (lemon juice, vinegar) or sweetness (honey, sugar)."
    ];
  }

  return [
    "Stay calm! The first step is to turn off the heat source or burner.",
    "Move your pan or pot to a cool surface to halt the cooking process.",
    "Evaluate the situation. If there is no fire or physical danger, check if you can salvaging the ingredients.",
    "If in doubt, it is safer to discard ruined food and start over than risk food poisoning or fire."
  ];
}
