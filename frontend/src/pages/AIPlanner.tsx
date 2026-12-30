import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  ExternalLink,
  Plus,
  X,
  RefreshCw,
} from 'lucide-react';
import {
  UserIcon,
  UsersIcon,
  SearchIcon,
  ClockIcon,
  StarPlannerIcon,
  HeartIcon,
  UtensilsIcon,
  AlertIcon,
} from '../components/icons/ChefIcons';
import { Button, Card } from '../components/common';
import { usePlannerSuggest } from '../hooks/usePlannerSuggest'
import type { PlannerRecipe } from '../hooks/usePlannerSuggest'
// ── Serving / time maps ────────────────────────────────────────────────────

const SERVING_MAP: Record<'me' | 'two' | 'family' | 'party', number> = {
  me: 1,
  two: 2,
  family: 4,
  party: 8,
};

const TIME_MAP: Record<'15' | '30' | '45' | '60', number> = {
  '15': 15,
  '30': 30,
  '45': 45,
  '60': 60,
};

// ── Skeleton components ────────────────────────────────────────────────────

function SkeletonTopCard() {
  return (
    <div className="rounded-container border border-[#E5E7EB] shadow-soft-lg overflow-hidden flex flex-col md:flex-row animate-pulse">
      <div className="w-full md:w-[40%] min-h-[220px] bg-slate-100" />
      <div className="flex-1 p-6 space-y-4">
        <div className="h-5 bg-slate-100 rounded-full w-3/4" />
        <div className="h-4 bg-slate-100 rounded-full w-full" />
        <div className="h-4 bg-slate-100 rounded-full w-5/6" />
        <div className="flex gap-2 pt-2">
          <div className="h-6 w-20 bg-slate-100 rounded-full" />
          <div className="h-6 w-24 bg-slate-100 rounded-full" />
        </div>
        <div className="h-10 bg-slate-100 rounded-2xl w-32 mt-4" />
      </div>
    </div>
  );
}

function SkeletonRow() {
  return (
    <div className="flex items-center justify-between p-4 bg-white border border-[#E5E7EB] rounded-container animate-pulse">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-slate-100 shrink-0" />
        <div className="space-y-2">
          <div className="h-4 w-40 bg-slate-100 rounded-full" />
          <div className="h-3 w-28 bg-slate-100 rounded-full" />
        </div>
      </div>
      <div className="w-5 h-5 rounded-full bg-slate-100" />
    </div>
  );
}

// ── Missing ingredient chips ───────────────────────────────────────────────

function MissingChips({ items }: { items: PlannerRecipe['missingIngredients'] }) {
  if (!items.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5 pt-1">
      {items.slice(0, 4).map(ing => (
        <span
          key={ing.name}
          className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-50 border border-rose-100 text-rose-600 text-[10px] font-bold rounded-full"
        >
          <X className="w-2.5 h-2.5" /> {ing.name}
        </span>
      ))}
      {items.length > 4 && (
        <span className="inline-flex items-center px-2.5 py-1 bg-slate-50 border border-slate-100 text-slate-500 text-[10px] font-bold rounded-full">
          +{items.length - 4} more
        </span>
      )}
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────

export const AIPlanner = () => {
  const navigate = useNavigate();

  // Serving / time selection
  const [servingKey, setServingKey] = useState<'me' | 'two' | 'family' | 'party'>('me');
  const [timeKey, setTimeKey] = useState<'15' | '30' | '45' | '60'>('30');

  // Pantry ingredients
  const [ingredients, setIngredients] = useState<string[]>(['Chicken', 'Rice']);
  const [inputValue, setInputValue] = useState('');

  const handleAddIngredient = (e: React.FormEvent) => {
    e.preventDefault();
    const val = inputValue.trim();
    if (val && !ingredients.includes(val)) {
      setIngredients(prev => [...prev, val]);
      setInputValue('');
    }
  };

  const handleRemoveIngredient = (ing: string) => {
    setIngredients(prev => prev.filter(i => i !== ing));
  };

  // Derived numeric values
  const servings = SERVING_MAP[servingKey];
  const maxTime = TIME_MAP[timeKey];

  // Live data hook (debounced 500ms, AbortController inside)
  const { recipes, isLoading, error, retry } = usePlannerSuggest(servings, maxTime, ingredients);

  const topRecipe = recipes[0] ?? null;
  const restRecipes = recipes.slice(1);

  // Navigate to RecipeOverview passing full recipe via router state
  const goToRecipe = (recipe: PlannerRecipe) => {
    navigate('/recipe', { state: { recipe } });
  };

  return (
    <div className="space-y-10 max-w-[900px] mx-auto px-4 py-2 select-none">

      {/* 1. Header */}
      <div className="flex justify-between items-center pb-4 border-b border-slate-100">
        <div className="space-y-1">
          <h1 className="text-headline-lg font-black text-slate-800">Plan Your Meal</h1>
          <p className="text-body-md text-slate-500">Let's find something perfect for you.</p>
        </div>
        <div className="flex items-center gap-4">
          <button className="p-2.5 hover:bg-slate-100 rounded-full text-slate-500 transition" aria-label="Search">
            <SearchIcon className="w-5 h-5" />
          </button>
          <img
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100&h=100"
            alt="Chef Profile avatar"
            className="w-10 h-10 rounded-full border-2 border-primary object-cover"
          />
        </div>
      </div>

      {/* 2. Servings Selection */}
      <div className="space-y-4">
        <h2 className="text-body-lg font-bold text-slate-800">First, for how many people?</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {(
            [
              { key: 'me', label: 'Just Me', icon: <UserIcon className="w-6 h-6 mb-2" />, count: '1' },
              { key: 'two', label: 'Two', icon: <UsersIcon className="w-6 h-6 mb-2" />, count: '2' },
              {
                key: 'family',
                label: 'Family',
                icon: (
                  <div className="flex gap-0.5 mb-2">
                    <UserIcon className="w-5 h-5" />
                    <UserIcon className="w-5 h-5" />
                  </div>
                ),
                count: '4',
              },
              { key: 'party', label: 'Party', icon: <StarPlannerIcon className="w-6 h-6 mb-2" />, count: '8' },
            ] as { key: 'me' | 'two' | 'family' | 'party'; label: string; icon: React.ReactNode; count: string }[]
          ).map(({ key, label, icon, count }) => {
            const isSelected = servingKey === key;
            return (
              <button
                key={key}
                onClick={() => setServingKey(key)}
                className={`flex flex-col items-center justify-center p-6 border rounded-container transition-all duration-300 relative ${isSelected
                    ? 'border-[#F97316] bg-white ring-2 ring-[#F97316]/10'
                    : 'border-[#E5E7EB] bg-white hover:bg-slate-50'
                  }`}
              >
                <span className={isSelected ? 'text-[#F97316]' : 'text-slate-500'}>{icon}</span>
                <span className="font-bold text-sm text-slate-800">{label}</span>
                <span className={`text-[10px] font-semibold mt-0.5 ${isSelected ? 'text-[#F97316]' : 'text-slate-400'}`}>
                  {count} {count === '1' ? 'person' : 'people'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Time Selection */}
      <div className="space-y-4">
        <h2 className="text-body-lg font-bold text-slate-800">How much time do you have?</h2>
        <div className="flex flex-wrap gap-3">
          {(['15', '30', '45', '60'] as const).map(time => {
            const isSelected = timeKey === time;
            return (
              <button
                key={time}
                onClick={() => setTimeKey(time)}
                className={`px-6 py-2.5 rounded-full border text-xs font-bold transition-all duration-200 cursor-pointer ${isSelected
                    ? 'border-[#9d4300] bg-orange-50/50 text-[#9d4300] font-black'
                    : 'border-[#E5E7EB] bg-white text-slate-600 hover:bg-slate-50'
                  }`}
              >
                {time === '60' ? '1 hour+' : `${time} min`}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Pantry Input */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-body-lg font-bold text-slate-800">What's in your pantry?</h2>
          <span className="text-xs font-medium text-slate-400">Optional</span>
        </div>

        <form onSubmit={handleAddIngredient} className="relative flex items-center">
          <SearchIcon className="w-[18px] h-[18px] absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            placeholder="Type ingredients (e.g., chicken, pasta)..."
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            className="w-full pl-10 pr-11 py-3 bg-[#FFFDF9] border border-[#E5DDD0] rounded-base text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#9d4300] focus:ring-2 focus:ring-[#F97316]/15 shadow-soft-sm text-sm font-medium transition-all duration-200"
          />
          <button
            type="submit"
            className="absolute right-2.5 p-1.5 hover:bg-primary-50 rounded-full text-[#9d4300] transition cursor-pointer"
            aria-label="Add ingredient"
          >
            <Plus className="w-4 h-4" strokeWidth={2} />
          </button>
        </form>

        <div className="flex flex-wrap gap-2 pt-1">
          {ingredients.map(ing => (
            <span
              key={ing}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#e7eefe] rounded-full text-xs font-semibold text-slate-700 border border-slate-100 shadow-soft-sm"
            >
              {ing}
              <button
                type="button"
                onClick={() => handleRemoveIngredient(ing)}
                className="hover:text-red-500 transition-colors p-0.5"
                aria-label={`Remove ${ing}`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* 5. Results Section */}
      <div className="space-y-6 pt-6 border-t border-slate-100">

        {/* Section header */}
        <div className="flex items-center justify-between">
          <h2 className="text-body-lg font-black text-slate-800 flex items-center gap-2">
            <StarPlannerIcon className="w-5 h-5" />
            {isLoading
              ? 'Finding matches…'
              : error
                ? 'Could not load recipes'
                : recipes.length > 0
                  ? `${recipes.length} dish${recipes.length !== 1 ? 'es' : ''} you can make`
                  : 'No matches yet'}
          </h2>
          {isLoading && (
            <RefreshCw className="w-4 h-4 text-slate-400 animate-spin" strokeWidth={1.75} />
          )}
        </div>

        {/* ── Loading skeleton ── */}
        {isLoading && (
          <div className="space-y-4">
            <SkeletonTopCard />
            <SkeletonRow />
            <SkeletonRow />
          </div>
        )}

        {/* ── Error state ── */}
        {!isLoading && error && (
          <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
            <div className="p-4 bg-rose-50 rounded-2xl">
              <AlertIcon className="w-8 h-8" />
            </div>
            <div>
              <p className="font-extrabold text-slate-700 text-sm">Something went wrong</p>
              <p className="text-xs text-slate-400 mt-1 max-w-xs">{error}</p>
            </div>
            <button
              onClick={retry}
              className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#F97316] hover:bg-[#ea580c] text-white font-bold text-sm transition cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" /> Retry
            </button>
          </div>
        )}

        {/* ── Empty state ── */}
        {!isLoading && !error && recipes.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
            <div className="p-4 bg-slate-50 rounded-2xl">
              <UtensilsIcon className="w-8 h-8" />
            </div>
            <div>
              <p className="font-extrabold text-slate-700 text-sm">No recipes found</p>
              <p className="text-xs text-slate-400 mt-1 max-w-xs">
                Try adding more ingredients or increasing your time limit.
              </p>
            </div>
          </div>
        )}

        {/* ── Top "Perfect Match" card ── */}
        {!isLoading && !error && topRecipe && (
          <Card
            padding="none"
            className="overflow-hidden flex flex-col md:flex-row items-stretch gap-0 border border-[#E5E7EB] shadow-soft-lg"
          >
            {/* Thumbnail */}
            <div className="relative w-full md:w-[40%] min-h-[220px] bg-slate-100 overflow-hidden shrink-0">
              {topRecipe.image ? (
                <img
                  src={topRecipe.image}
                  alt={topRecipe.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <UtensilsIcon className="w-12 h-12" />
                </div>
              )}
              {/* Time badge */}
              <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-slate-700 flex items-center gap-1.5 shadow-soft-sm">
                <ClockIcon className="w-3.5 h-3.5" />
                <span>{topRecipe.readyInMinutes}m</span>
              </div>
              {/* Match % badge */}
              <div className="absolute top-4 right-4 bg-[#F97316] text-white px-3 py-1 rounded-full text-xs font-black shadow-soft-sm">
                {topRecipe.matchPercent}% match
              </div>
            </div>

            {/* Details */}
            <div className="flex-1 p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-headline-sm font-extrabold text-slate-800">{topRecipe.title}</h3>
                    {topRecipe.source === 'forkify' && (
                      <span className="px-2 py-0.5 bg-orange-50 border border-orange-100 text-[10px] font-bold text-[#9d4300] rounded-full shrink-0">
                        via Forkify
                      </span>
                    )}
                  </div>
                  <button className="p-1.5 hover:bg-slate-100 rounded-full transition" aria-label="Save recipe">
                    <HeartIcon className="w-5 h-5" filled={false} />
                  </button>
                </div>

                <p className="text-body-md text-slate-500 leading-relaxed line-clamp-3">
                  {topRecipe.summary}
                </p>

                {/* Tags */}
                {topRecipe.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {topRecipe.tags.map(tag => (
                      <span
                        key={tag}
                        className="px-3 py-1 bg-slate-50 border border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-500 rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Missing ingredients */}
                <MissingChips items={topRecipe.missingIngredients} />
              </div>

              <div className="pt-2">
                {topRecipe.steps.length === 0 && topRecipe.sourceUrl ? (
                  <a
                    href={topRecipe.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-5 py-2.5 text-sm font-bold rounded-base bg-[#9d4300] hover:bg-[#783100] text-white shadow-soft-sm transition-all duration-200 border border-transparent cursor-pointer"
                  >
                    <span>View full method</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                ) : (
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => goToRecipe(topRecipe)}
                    className="w-full sm:w-auto font-bold bg-[#9d4300] hover:bg-[#783100] text-white border-transparent cursor-pointer"
                    rightIcon={<ChevronRight className="w-4 h-4" />}
                  >
                    View Recipe
                  </Button>
                )}
              </div>
            </div>
          </Card>
        )}

        {/* ── Remaining rows ── */}
        {!isLoading && !error && restRecipes.length > 0 && (
          <div className="space-y-3">
            {restRecipes.map(recipe => {
              const isExternal = recipe.steps.length === 0 && Boolean(recipe.sourceUrl);
              const content = (
                <>
                  <div className="flex items-center gap-4 min-w-0">
                    {recipe.image ? (
                      <img
                        src={recipe.image}
                        alt={recipe.title}
                        className="w-12 h-12 rounded-xl object-cover shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                        <UtensilsIcon className="w-5 h-5" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-extrabold text-sm text-slate-800 group-hover:text-primary transition-colors truncate">
                          {recipe.title}
                        </h4>
                        {recipe.source === 'forkify' && (
                          <span className="px-2 py-0.5 bg-orange-50 border border-orange-100 text-[9px] font-bold text-[#9d4300] rounded-full shrink-0">
                            via Forkify
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 flex items-center gap-1 flex-wrap mt-0.5">
                        <span className="inline-flex items-center gap-1">
                          <ClockIcon className="w-3.5 h-3.5" />
                          {recipe.readyInMinutes}m
                        </span>
                        {recipe.tags[0] ? ` · ${recipe.tags[0]}` : ''}
                        <span className="ml-1.5 font-semibold text-[#F97316]">{recipe.matchPercent}% match</span>
                        {isExternal && (
                          <span className="ml-1.5 font-semibold text-[#9d4300] inline-flex items-center gap-0.5">
                            · View full method <ExternalLink className="w-3 h-3" />
                          </span>
                        )}
                      </p>
                      <MissingChips items={recipe.missingIngredients} />
                    </div>
                  </div>
                  {isExternal ? (
                    <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-[#9d4300] transition-colors shrink-0 self-center" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-slate-400 group-hover:translate-x-0.5 transition-transform shrink-0 self-center" />
                  )}
                </>
              );

              return isExternal ? (
                <a
                  key={recipe.id}
                  href={recipe.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white border border-[#E5E7EB] hover:bg-slate-50 rounded-container cursor-pointer transition shadow-soft-sm group gap-3 sm:gap-0"
                >
                  {content}
                </a>
              ) : (
                <div
                  key={recipe.id}
                  onClick={() => goToRecipe(recipe)}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white border border-[#E5E7EB] hover:bg-slate-50 rounded-container cursor-pointer transition shadow-soft-sm group gap-3 sm:gap-0"
                >
                  {content}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
