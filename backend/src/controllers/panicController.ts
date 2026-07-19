import { Request, Response, NextFunction } from 'express';

/**
 * POST /api/panic
 * Trigger and log a kitchen emergency situation, returning rapid response instructions
 */
export const panic = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { emergencyType } = req.body;

    console.log('[PanicController.panic] Emergency triggered:', emergencyType);

    // Boilerplate empty response
    res.status(200).json({
      success: true,
      message: 'Emergency panic route active',
      emergencyType,
      instructions: []
    });
  } catch (error) {
    next(error);
  }
};
