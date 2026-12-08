import { Request, Response, NextFunction } from 'express';
import { generatePanicAdvice } from '../services/aiService';

/**
 * POST /api/panic
 * Trigger and log a kitchen emergency situation, returning rapid response instructions
 */
export const panic = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { problem, currentStep, emergencyType } = req.body;

    // Use problem as primary description, fallback to emergencyType
    const description = problem || emergencyType || 'general emergency';
    const stepText = currentStep || 'general cooking';

    console.log('[PanicController.panic] Emergency triggered:', description, 'at step:', stepText);

    // Generate response instructions
    const instructions = await generatePanicAdvice(description, stepText);

    res.status(200).json({
      success: true,
      message: 'Emergency panic advice generated',
      emergencyType: emergencyType || description,
      instructions
    });
  } catch (error) {
    next(error);
  }
};
