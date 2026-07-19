import { Request, Response, NextFunction } from 'express';

/**
 * POST /api/recipe/generate
 * Generate a recipe based on ingredients, servings, and duration constraints
 */
export const generate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { ingredients, servings, time, budget } = req.body;

    console.log('[RecipeController.generate] Generating recipe with:', { ingredients, servings, time, budget });

    // Boilerplate empty response
    res.status(200).json({
      success: true,
      message: 'Recipe generation route active',
      recipe: null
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
