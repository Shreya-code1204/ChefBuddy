import { SupabaseClient } from '@supabase/supabase-js'

export async function searchRecipes(client: SupabaseClient, query: string) {
    const trimmed = query.trim()
    if (!trimmed) return []

    const { data, error } = await client
        .from('recipes')
        .select('*')
        .ilike('title', `%${trimmed}%`)
        .limit(10)

    if (error) throw error
    return data
}
interface RecipeIngredient {
    name: string
}

export function scoreRecipeByPantry(recipe: any, pantryNames: string[]): number {
    const pantrySet = pantryNames.map(n => n.toLowerCase())
    const recipeIngredients: string[] = (recipe.ingredients as RecipeIngredient[]).map(i => i.name.toLowerCase())

    const matchCount = recipeIngredients.filter(name =>
        pantrySet.some(p => name.includes(p))
    ).length

    return recipeIngredients.length > 0 ? matchCount / recipeIngredients.length : 0
}

export async function getLeftoverSuggestions(client: SupabaseClient, pantryNames: string[]) {
    if (pantryNames.length === 0) return []

    const { data: recipes, error } = await client.from('recipes').select('*')
    if (error) throw error

    return recipes
        .map(r => ({ ...r, matchScore: scoreRecipeByPantry(r, pantryNames) }))
        .filter(r => r.matchScore > 0)
        .sort((a, b) => b.matchScore - a.matchScore)
        .slice(0, 6)
}
export async function saveRecipe(client: SupabaseClient, userId: string, recipeId: string) {
    const { error } = await client
        .from('saved_recipes')
        .insert({ user_id: userId, recipe_id: recipeId })
    if (error) throw error
}

export async function unsaveRecipe(client: SupabaseClient, userId: string, recipeId: string) {
    const { error } = await client
        .from('saved_recipes')
        .delete()
        .eq('user_id', userId)
        .eq('recipe_id', recipeId)
    if (error) throw error
}

export async function getSavedRecipeIds(client: SupabaseClient, userId: string): Promise<string[]> {
    const { data, error } = await client
        .from('saved_recipes')
        .select('recipe_id')
        .eq('user_id', userId)
    if (error) throw error
    return data.map(row => row.recipe_id)
}
export async function getSavedRecipesWithDetails(client: SupabaseClient, userId: string) {
    const { data, error } = await client
        .from('saved_recipes')
        .select('id, recipe_id, recipes(*)')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

    if (error) throw error

    return data.map((row: any) => ({
        savedId: row.id,
        ...row.recipes,
    }))
}
