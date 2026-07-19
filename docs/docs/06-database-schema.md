# 06 Database Schema

## users
id, name, email, created_at

## kitchen_profiles
user_id, utensils(json), spice_level, cuisines(json), diet, default_servings

## saved_recipes
id,user_id,title,recipe_json,created_at

## recipe_history
id,user_id,query,response_json,created_at

## community_recipes (future)
id,title,author,region,cuisine,status,recipe_json

Relations:
users 1:N kitchen_profiles
users 1:N saved_recipes
users 1:N recipe_history
