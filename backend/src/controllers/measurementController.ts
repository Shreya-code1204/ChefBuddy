import { Request, Response, NextFunction } from 'express';

/**
 * POST /api/measurement
 * Convert cooking units or scale ingredient measurements
 */
export const measurement = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { value, fromUnit, toUnit, ingredient } = req.body;

    console.log('[MeasurementController.measurement] Converting measurement:', { value, fromUnit, toUnit, ingredient });

    // Boilerplate empty response
    res.status(200).json({
      success: true,
      message: 'Measurement conversion route active',
      convertedValue: 0
    });
  } catch (error) {
    next(error);
  }
};
