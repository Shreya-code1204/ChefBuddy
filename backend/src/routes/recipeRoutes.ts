import { Router, Request, Response, NextFunction } from 'express';
import { discoverRecipes } from '../services/geminiService';

export const recipeRouter = Router();

/**
 * @route POST /api/recipes/discover
 * @desc Get recipe recommendations based on ingredients, servings, time, and budget constraints
 */
recipeRouter.post('/discover', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { ingredients, servings, time, budget } = req.body;

    console.log(`[RecipesRoute] Received discovery request:`, {
      ingredients,
      servings,
      time,
      budget
    });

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
