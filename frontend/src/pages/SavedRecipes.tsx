import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@clerk/react';
import { getSupabaseClient } from '../lib/supabase';
import { Card } from '../components/common';
import { HeartIcon, UtensilsIcon, DollarIcon } from '../components/icons/ChefIcons';
import { getSavedRecipesWithDetails, unsaveRecipe } from '../services/recipeService';

export const SavedRecipes = () => {
  const navigate = useNavigate();
  const { userId, getToken } = useAuth();
  const [savedRecipes, setSavedRecipes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSavedRecipes = async () => {
      if (!userId) return;
      try {
        const token = await getToken();
        const client = getSupabaseClient(token);
        const recipes = await getSavedRecipesWithDetails(client, userId);
        setSavedRecipes(recipes);
      } catch (err) {
        console.error('Error fetching saved recipes:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSavedRecipes();
  }, [userId, getToken]);

  const handleUnsave = async (recipeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!userId) return;

    // Optimistic update
    setSavedRecipes((prev) => prev.filter((r) => r.id !== recipeId && r.recipe_id !== recipeId));

    try {
      const token = await getToken();
      const client = getSupabaseClient(token);
      await unsaveRecipe(client, userId, recipeId);
    } catch (err) {
      console.error('Failed to unsave recipe:', err);
      // Re-fetch in case of failure to sync correctly
      const token = await getToken();
      const client = getSupabaseClient(token);
      const recipes = await getSavedRecipesWithDetails(client, userId);
      setSavedRecipes(recipes);
    }
  };

  return (
    <div className="min-h-screen bg-[#f9f9ff] py-10 px-4 sm:px-6 lg:px-8">
      <div className="space-y-10 max-w-[1200px] mx-auto select-none">
        {/* Header */}
        <div className="flex justify-between items-center pb-4 border-b border-slate-100">
          <div className="space-y-1">
            <h1 className="text-headline-lg font-black text-slate-800">Saved Recipes</h1>
            <p className="text-body-md text-slate-500">Your collection of bookmarked culinary creations.</p>
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <span className="text-sm text-slate-400 animate-pulse">Loading saved recipes...</span>
          </div>
        ) : savedRecipes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4 text-center">
            <div className="p-4 bg-[#FFF7ED] rounded-full">
              <HeartIcon className="w-8 h-8" filled={false} />
            </div>
            <p className="text-body-md text-slate-500 font-medium">
              No saved recipes yet — tap the heart on any recipe to save it here
            </p>
            <button
              onClick={() => navigate('/dashboard')}
              className="text-xs font-bold text-indigo-500 hover:text-indigo-600 transition"
            >
              Explore Recipes
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {savedRecipes.map((recipe) => (
              <Card
                key={recipe.id}
                padding="none"
                hoverable
                onClick={() => navigate('/recipe', { state: { recipeId: recipe.id } })}
                className="overflow-hidden border border-[#E5E7EB] shadow-soft-sm flex flex-col justify-between"
              >
                {/* Visual Cover */}
                <div className="relative h-44 bg-slate-100 overflow-hidden shrink-0 flex items-center justify-center border-b border-slate-100/50">
                  {recipe.image_url || recipe.image ? (
                    <img
                      src={recipe.image_url || recipe.image}
                      alt={recipe.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center space-y-1 text-slate-400">
                      <UtensilsIcon className="w-10 h-10" />
                    </div>
                  )}
                  {/* Bookmark Button */}
                  <button
                    onClick={(e) => handleUnsave(recipe.id, e)}
                    className="absolute top-3 right-3 p-1.5 bg-white/95 backdrop-blur rounded-full transition shadow-soft-sm"
                  >
                    <HeartIcon className="w-4 h-4" filled />
                  </button>
                </div>

                {/* Content */}
                <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-1">
                    {/* Tags if available */}
                    {recipe.tags && Array.isArray(recipe.tags) && recipe.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {recipe.tags.map((tag: string) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 bg-slate-50 border border-slate-100 text-[9px] font-bold uppercase tracking-wider text-slate-400 rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <h4 className="font-extrabold text-sm text-slate-800 leading-snug pt-1">
                      {recipe.title}
                    </h4>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-50 text-[10px] font-bold text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <DollarIcon className="w-3.5 h-3.5" />
                      {recipe.price_per_serving || recipe.price || '$4.00/serving'}
                    </span>
                    <span className="text-[#9d4300] bg-orange-50 px-2 py-0.5 rounded-full border border-orange-100/50">
                      {recipe.difficulty || 'Easy'}
                    </span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
