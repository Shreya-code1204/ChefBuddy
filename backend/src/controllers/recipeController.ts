import { Request, Response, NextFunction } from 'express';
import { generateRecipe } from '../services/aiService';
import { validateRecipeJSON } from '../validators/recipeValidator';

/**
 * POST /api/recipe/generate
 * Generate a recipe based on ingredients, servings, and duration constraints
 */
export const generate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { ingredients, servings, time, budget } = req.body;

    console.log('[RecipeController.generate] Generating recipe with:', { ingredients, servings, time, budget });

    const recipeData = await generateRecipe(
      ingredients || '',
      servings || '',
      time || '',
      budget || ''
    );

    const isValid = validateRecipeJSON(recipeData);

    if (!isValid) {
      console.error('[RecipeController.generate] Recipe JSON validation failed. Object keys did not match strict contract.');
      res.status(502).json({
        success: false,
        error: 'Bad Gateway',
        message: 'The AI model returned an invalid recipe structure.'
      });
      return;
    }

    res.status(200).json({
      success: true,
      recipe: recipeData
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/recipe/substitute
 * Suggest an ingredient substitute
 */
export const substitute = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { ingredient, recipeContext } = req.body;

    console.log('[RecipeController.substitute] Finding substitute for:', ingredient);

    // Boilerplate empty response
    res.status(200).json({
      success: true,
      message: 'Recipe substitute route active',
      substitute: null
    });
  } catch (error) {
    next(error);
  }
};
