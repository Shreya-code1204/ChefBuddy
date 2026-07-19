import { GoogleGenerativeAI } from '@google/generative-ai';

export interface RecipeResult {
  id: string;
  name: string;
  desc: string;
  time: string;
  difficulty: string;
  budget: string;
  servings: string;
  ingredients: string[];
  instructions: string[];
}

const MOCK_RECIPES: RecipeResult[] = [
  {
    id: 'salmon',
    name: 'Golden Honey Garlic Salmon',
    desc: 'Glazed pan-seared salmon fillet prepared with fresh lemon, garlic, and pure honey.',
    time: '20 mins',
    difficulty: 'Medium',
    budget: 'Standard ($$)',
    servings: '1-2 people',
    ingredients: [
      '2 fresh Salmon fillets (skin-on preferred)',
      '3 cloves Garlic, finely minced',
      '3 tbsp Honey',
      '2 tbsp Soy sauce (low-sodium)',
      '1 tbsp Lemon juice (freshly squeezed)',
      '1 tbsp Olive oil',
      '1 pinch Salt & black pepper'
    ],
    instructions: [
      'Pat the salmon fillets dry with paper towels. Generously season both sides with a pinch of salt and black pepper.',
      'Heat olive oil in a skillet over medium-high heat. Once hot, place the salmon fillets skin-side down. Sear for 4-5 minutes without moving them.',
      'Flip the salmon carefully. Reduce the stove heat to medium. Add the minced garlic, soy sauce, fresh lemon juice, and honey around the salmon in the pan.',
      'Spoon the bubbling honey garlic glaze over the top of the salmon fillets continuously for 3-4 minutes, until the salmon is cooked through and flaky.'
    ]
  },
  {
    id: 'pasta',
    name: 'Zesty Lemon Herb Pasta',
    desc: 'Light spaghetti tossed with cold-pressed olive oil, minced garlic, lemon zest, and parsley.',
    time: '15 mins',
    difficulty: 'Easy',
    budget: 'Economy ($)',
    servings: '1-2 people',
    ingredients: [
      '8 oz Spaghetti or Linguine',
      '2 tbsp Olive oil',
      '3 cloves Garlic, minced',
      'Zest and juice of 1 Lemon',
      '1/4 cup Fresh Parsley, chopped',
      '1/4 cup Parmesan cheese, grated (optional)',
      'Salt and red pepper flakes to taste'
    ],
    instructions: [
      'Cook pasta in a large pot of salted boiling water according to package instructions until al dente.',
      'While pasta cooks, heat olive oil in a pan over medium heat. Sauté the minced garlic for about 1 minute until fragrant (do not let it brown).',
      'Drain the pasta, reserving 1/2 cup of pasta water. Add pasta, lemon juice, lemon zest, and parsley to the pan with garlic oil.',
      'Toss everything together, adding a splash of pasta water if too dry. Top with parmesan cheese, salt, and red pepper flakes before serving.'
    ]
  },
  {
    id: 'stirfry',
    name: 'One-Pan Veggie Stir-Fry',
    desc: 'Crispy broccoli, bell peppers, and carrots sautéed in a savory soy-sesame glaze.',
    time: '18 mins',
    difficulty: 'Easy',
    budget: 'Economy ($)',
    servings: '3-4 people',
    ingredients: [
      '1 cup Broccoli florets',
      '1 Red bell pepper, sliced',
      '1 Large carrot, julienned',
      '1 tbsp Cooking oil',
      '2 tbsp Soy sauce',
      '1 tbsp Sesame oil',
      '1 tsp Ginger, grated',
      '1 tsp Garlic, minced'
    ],
    instructions: [
      'Prepare all vegetables: chop broccoli, slice bell pepper, and julienne the carrot (Mise en Place).',
      'Heat cooking oil in a large skillet or wok over high heat. Add garlic and ginger, cooking for 30 seconds until fragrant.',
      'Add broccoli and carrots to the pan first. Sauté for 3 minutes, then add the bell pepper slices. Cook for another 2-3 minutes until veggies are tender-crisp.',
      'Pour in the soy sauce and sesame oil. Toss well to coat all vegetables uniformly and serve immediately.'
    ]
  }
];

export async function discoverRecipes(
  ingredients: string,
  servings: string,
  time: string,
  budget: string
): Promise<RecipeResult[]> {
  const isMock = process.env.GEMINI_MODE === 'mock' || !process.env.GEMINI_API_KEY;

  if (isMock) {
    console.log('[GeminiService] Running in MOCK mode. Returning filtered local recipes.');
    
    // Filter sample results based on servings or budget query if possible, else return mock database
    const filtered = MOCK_RECIPES.filter((r) => {
      const matchServings = servings && r.servings.toLowerCase().includes(servings.toLowerCase());
      const matchBudget = budget && r.budget.toLowerCase().includes(budget.toLowerCase());
      return matchServings || matchBudget;
    });

    return filtered.length > 0 ? filtered : MOCK_RECIPES;
  }

  try {
    console.log('[GeminiService] Contacting live Gemini API...');
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
    
    // We use gemini-1.5-flash for fast, reliable structured JSON outputs
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      generationConfig: {
        responseMimeType: 'application/json'
      }
    });

    const prompt = `You are a professional chef instructing a beginner. Based on the user's constraints, recommend 2 to 3 recipes that fit.
    
Constraints:
- Ingredients available/preferred: ${ingredients || 'Any'}
- Servings needed: ${servings || '1-2 people'}
- Prep/Cook Time limit: ${time || 'Under 30 mins'}
- Budget level: ${budget || 'Standard ($$)'}

Return a JSON array of recipe objects. Do not wrap in markdown code blocks.
Each recipe object MUST have the following structure:
{
  "id": "unique-slug-string",
  "name": "Recipe Title",
  "desc": "Short description of the recipe",
  "time": "Total duration (e.g. '20 mins')",
  "difficulty": "Easy, Medium, or Hard",
  "budget": "Economy ($), Standard ($$), or Premium ($$$)",
  "servings": "Servings description matching user request",
  "ingredients": ["Array of ingredients with exact quantities"],
  "instructions": ["Step-by-step cooking steps. Write clear, action-oriented items."]
}`;

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }]
    });

    const responseText = result.response.text();
    if (!responseText) {
      throw new Error('Empty response received from Gemini.');
    }

    const recipes = JSON.parse(responseText) as RecipeResult[];
    return recipes;

  } catch (error: any) {
    console.error('[GeminiService] Error querying Gemini API:', error.message);
    console.log('[GeminiService] Falling back to mock data...');
    return MOCK_RECIPES;
  }
}
