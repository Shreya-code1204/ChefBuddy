import { Router } from 'express';
import { suggestRecipes } from '../controllers/plannerController';

export const plannerRouter = Router();

// GET /api/planner/suggest?servings=2&maxTime=30&ingredients=chicken,rice
plannerRouter.get('/suggest', suggestRecipes);