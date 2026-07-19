# 02-system-design.md

## ChefBuddy System Design (MVP)

### Purpose
Defines the complete technical architecture, responsibilities of each layer, request flow, APIs, integrations, security, scalability, and engineering rules.

## High-Level Architecture

User Browser -> React (Vite + Tailwind) -> Express Backend -> Gemini API + Supabase

### Layers
1. Presentation Layer (React)
- Landing Page
- Dashboard
- AI Planner
- Recipe Overview
- Cooking Mode
- Kitchen Settings
- Saved Recipes

Responsibilities:
- Render UI
- Handle input
- Display loading/error states
- Never call Gemini directly

Reusable Components:
- Navbar
- Footer
- Button
- Input
- Card
- Modal
- ProgressBar
- RecipeCard
- CookingStep
- Timer
- PanicPanel
- Toast

2. Application Layer (Express)
Responsibilities:
- Validate requests
- Build AI prompts
- Read/write Supabase
- Parse AI JSON
- Authentication

Routes:
- POST /api/recipe/generate
- POST /api/recipe/substitute
- POST /api/panic
- POST /api/measurement
- GET/PUT /api/settings
- GET/POST /api/saved-recipes

3. Intelligence Layer (Gemini)
Responsibilities:
- Recipe generation
- Scaling
- Ingredient substitution
- Cooking explanations
- Panic recovery
- Return structured JSON only

4. Data Layer (Supabase)
Initial tables:
- users
- kitchen_profiles
- saved_recipes
- recipe_history

Future:
- community_recipes
- recipe_reviews
- recipe_reports

## Recipe Request Flow
1. User enters request.
2. Frontend calls backend.
3. Backend validates.
4. Backend loads kitchen profile.
5. Backend builds prompt.
6. Gemini returns JSON.
7. Backend validates JSON.
8. Frontend renders recipe.

## Cooking Flow
Recipe Overview -> Checklist -> Cooking Mode -> Completion.
Panic Mode available on every cooking step.

## AI Output Contract
Fields:
- recipe
- servings
- cookTime
- difficulty
- ingredients
- substitutions
- shoppingList
- steps
- tips
- warnings

## Frontend Structure
src/components
src/pages
src/layouts
src/services
src/hooks
src/context
src/utils
src/constants
src/assets

## Backend Structure
controllers
routes
services
middleware
prompts
validators
config
utils

## Security
- .env for secrets
- Rate limiting
- Input validation
- API key protection

## Performance
- Lazy loading
- Debounced search
- Optimized assets
- Cached static content

## Architecture Principles
- Component-first
- Reusable UI
- Business logic separated from UI
- AI isolated behind backend
- Database stores trusted data
- AI personalizes data

## Future Architecture
Knowledge Layer (Recipes + User Data)
Intelligence Layer (AI)
Experience Layer (React UI)
