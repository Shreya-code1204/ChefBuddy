import { Router } from 'express';
import { generate, substitute } from '../controllers/recipeController';
import { searchOnlineRecipes } from '../controllers/recipeSearchController';
import { discoverRecipes } from '../services/geminiService';

export const recipeRouter = Router();

// Live online recipe + leftover search (Spoonacular -> TheMealDB -> Catalog -> Gemini)
recipeRouter.get('/search', searchOnlineRecipes);

// Existing discovery route for the conversational UI
recipeRouter.post('/discover', async (req, res, next) => {
  try {
    const { ingredients, servings, time, budget } = req.body;
    const recipes = await discoverRecipes(
      ingredients || '',
      servings || '',
      time || '',
      budget || ''
    );
    res.json({
      success: true,
      count: recipes.length,
      recipes
    });
  } catch (error) {
    next(error);
  }
});

// New specification routes
recipeRouter.post('/generate', generate);
recipeRouter.post('/substitute', substitute);
