import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { recipeRouter } from './routes/recipeRoutes';
import { panicRouter } from './routes/panicRoutes';
import { measurementRouter } from './routes/measurementRoutes';
import { settingsRouter } from './routes/settingsRoutes';
import { plannerRouter } from './routes/plannerRoutes';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    mode: process.env.GEMINI_MODE || 'live'
  });
});

// Routes
app.use('/api/recipes', recipeRouter);
app.use('/api/recipe', recipeRouter);
app.use('/api/panic', panicRouter);
app.use('/api/measurement', measurementRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/planner', plannerRouter);

// Global Error Handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Unhandled Backend Error:', err.message);
  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message || 'An unexpected error occurred on the server.'
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`ChefBuddy backend server running on http://localhost:${PORT}`);
});
