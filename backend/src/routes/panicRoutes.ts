import { Router } from 'express';
import { panic } from '../controllers/panicController';

export const panicRouter = Router();

panicRouter.post('/', panic);
