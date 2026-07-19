# 07 API Specification

POST /api/recipe/generate
Input: ingredients/query, servings, budget, time, cuisine, occasion
Output: Recipe JSON

POST /api/recipe/substitute
Input: ingredient
Output: alternatives

POST /api/panic
Input: problem,current_step
Output: recovery advice

POST /api/measurement
Input: quantity, unit, kitchen_profile
Output: converted measurement

GET /api/settings
PUT /api/settings

GET /api/saved-recipes
POST /api/saved-recipes
DELETE /api/saved-recipes/:id

Errors:
400 validation
401 unauthorized
429 rate limit
500 server
