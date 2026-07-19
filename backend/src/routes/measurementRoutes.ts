import { Router } from 'express';
import { measurement } from '../controllers/measurementController';

export const measurementRouter = Router();

measurementRouter.post('/', measurement);
