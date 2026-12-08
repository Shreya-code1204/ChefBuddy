import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  CheckSquare,
  Check,
  Play,
  Droplet,
} from 'lucide-react';
import {
  ClockIcon,
  AwardIcon,
  ChefHatIcon,
  SearchIcon,
  UsersIcon,
  CheckBadgeIcon,
  ListIcon,
  CalendarIcon,
  StarPlannerIcon,
  FlameIcon,
  UtensilsIcon,
} from '../components/icons/ChefIcons';
import { Button, Card } from '../components/common';
import type { PlannerRecipe } from '../hooks/usePlannerSuggest';

// ── Fallback static data (shown when no recipe is passed via router state) ──

const FALLBACK_RECIPE: PlannerRecipe = {
  id: 0,
  title: 'Creamy Garlic Tuscan Salmon',
  image: '/tuscan_salmon.png',
  readyInMinutes: 25,
  servings: 2,
  tags: ['Beginner Friendly', 'High Protein'],
  summary:
    'A foolproof, restaurant-quality dish that looks impressive but is incredibly forgiving for beginners. Rich, creamy, and bursting with sun-dried tomato flavor.',
  matchPercent: 100,
  usedIngredients: [],
  missingIngredients: [],
  steps: [
    { number: 1, step: 'Pat the salmon dry and season with salt and pepper.' },
    { number: 2, step: 'Heat olive oil and butter in a large skillet over medium-high heat.' },
    { number: 3, step: 'Sear salmon fillets for 4-5 minutes per side, then set aside.' },
    { number: 4, step: 'In the same pan, sauté garlic until fragrant, about 1 minute.' },
    { number: 5, step: 'Add sun-dried tomatoes and heavy cream. Simmer for 3 minutes.' },
    { number: 6, step: 'Stir in baby spinach until wilted. Return salmon and serve.' },
  ],
  ingredients: [
    { name: 'Salmon fillets', amount: '2 (300g)' },
    { name: 'Olive oil', amount: '15 ml' },
    { name: 'Butter', amount: '30 g' },
    { name: 'Garlic, minced', amount: '4 cloves' },
    { name: 'Sun-dried tomatoes', amount: '80 g' },
    { name: 'Heavy cream', amount: '120 ml' },
    { name: 'Baby spinach', amount: '3 handfuls' },
  ],
};

const ICON_CYCLE = [
  <UtensilsIcon key="utensils" className="w-4 h-4" />,
  <Droplet key="droplet" className="w-4 h-4 text-sky-500" />,
  <FlameIcon key="flame" className="w-4 h-4" />,
  <AwardIcon key="award" className="w-4 h-4" />,
  <StarPlannerIcon key="star" className="w-4 h-4" />,
];

export const RecipeOverview = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Pull recipe from router state (passed by AIPlanner) or fall back
  const passedRecipe = (location.state as { recipe?: PlannerRecipe } | null)?.recipe ?? null;
  const recipe = passedRecipe ?? FALLBACK_RECIPE;

  // Serving counter – start at the recipe's intended servings
  const [servingsCount, setServingsCount] = useState(recipe.servings);

  // Toggle for metric vs utensils
  const [measurementUnit, setMeasurementUnit] = useState<'metric' | 'utensils'>('metric');

  // Checklist states
  const [preps, setPreps] = useState([
    { text: "Wash your hands (seriously, let's start clean).", checked: false },
    { text: "Clear some counter space next to the stove. You'll need room for the ingredients.", checked: false },
    { text: 'Read through all the steps once before starting — it makes everything easier!', checked: false },
  ]);

  const togglePrep = (index: number) => {
    setPreps(preps.map((p, i) => (i === index ? { ...p, checked: !p.checked } : p)));
  };

  // Scale ingredient amounts by servings ratio
  const scaleFactor = recipe.servings > 0 ? servingsCount / recipe.servings : 1;

  return (
    <div className="space-y-8 max-w-[1100px] mx-auto px-4 py-2 select-none">

      {/* Header bar */}
      <div className="flex justify-between items-center pb-4 border-b border-slate-100 shrink-0">
        <div className="flex items-center gap-2.5">
          <ChefHatIcon className="w-7 h-7" />
          <span className="font-extrabold text-lg tracking-tight text-slate-800">ChefBuddy</span>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-500">
          <button onClick={() => navigate('/dashboard')} className="hover:text-[#F97316] transition">Dashboard</button>
          <button className="hover:text-[#F97316] transition">Community</button>
          <button className="hover:text-[#F97316] border-b-2 border-[#F97316] text-[#F97316] pb-1">Saved</button>
        </nav>

        <div className="flex items-center gap-4">
          <button className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition" aria-label="Search">
            <SearchIcon className="w-5 h-5" />
          </button>
          <img
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100&h=100"
            alt="Chef profile"
            className="w-10 h-10 rounded-full object-cover border border-[#E5E7EB]"
          />
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* Left: Recipe details */}
        <div className="lg:col-span-7 space-y-6">

          {/* Hero image */}
          <div className="relative h-[320px] rounded-feature bg-slate-100 overflow-hidden border border-[#E5E7EB] shadow-soft-sm">
            {recipe.image ? (
              <img src={recipe.image} alt={recipe.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <UtensilsIcon className="w-16 h-16" />
              </div>
            )}
            <div className="absolute top-4 left-4 bg-white/95 backdrop-blur px-3.5 py-1.5 rounded-full text-[10px] font-bold text-slate-700 flex items-center gap-1.5 shadow-soft-sm border border-slate-100">
              <CheckSquare className="w-3.5 h-3.5 text-emerald-500" />
              <span className="uppercase tracking-wider">ChefBuddy Verified</span>
            </div>
            {recipe.matchPercent > 0 && (
              <div className="absolute top-4 right-4 bg-[#F97316] text-white px-3.5 py-1.5 rounded-full text-[10px] font-black shadow-soft-sm">
                {recipe.matchPercent}% pantry match
              </div>
            )}
          </div>

          <div className="space-y-2">
            <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight leading-none">
              {recipe.title}
            </h1>
            <p className="text-body-md text-slate-600 leading-relaxed">{recipe.summary}</p>

            {/* Tags */}
            {recipe.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {recipe.tags.map(tag => (
                  <span key={tag} className="px-3 py-1 bg-slate-50 border border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-500 rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Quick info grid */}
          <div className="grid grid-cols-3 gap-4">
            <Card padding="md" className="flex flex-col items-center justify-center text-center gap-1 bg-[#f9f9ff] border border-[#E5E7EB]">
              <ClockIcon className="w-5 h-5 mb-1" />
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Total Time</span>
              <span className="text-sm font-black text-slate-800">{recipe.readyInMinutes} Min</span>
            </Card>

            <Card padding="md" className="flex flex-col items-center justify-center text-center gap-1 bg-[#f9f9ff] border border-[#E5E7EB]">
              <AwardIcon className="w-5 h-5 mb-1" />
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Difficulty</span>
              <span className="text-sm font-black text-slate-800">Beginner</span>
            </Card>

            <Card padding="md" className="flex flex-col items-center justify-center text-center gap-1 bg-[#f9f9ff] border border-[#E5E7EB]">
              <UsersIcon className="w-5 h-5 mb-1" />
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Servings</span>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => servingsCount > 1 && setServingsCount(servingsCount - 1)}
                  className="w-5 h-5 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center font-bold text-xs text-slate-700 transition"
                >
                  -
                </button>
                <span className="text-sm font-black text-slate-800">{servingsCount}</span>
                <button
                  onClick={() => setServingsCount(servingsCount + 1)}
                  className="w-5 h-5 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center font-bold text-xs text-slate-700 transition"
                >
                  +
                </button>
              </div>
            </Card>
          </div>

          {/* Before you start checklist */}
          <Card padding="lg" className="border border-[#E5E7EB] bg-white shadow-soft-sm space-y-4">
            <h3 className="text-body-lg font-black text-slate-800 flex items-center gap-2">
              <CheckBadgeIcon className="w-5 h-5" />
              Before You Start
            </h3>
            <div className="space-y-3">
              {preps.map((prep, idx) => (
                <div
                  key={idx}
                  onClick={() => togglePrep(idx)}
                  className={`flex items-start gap-3.5 p-3 rounded-2xl border transition-all cursor-pointer select-none ${
                    prep.checked
                      ? 'border-emerald-500/60 bg-emerald-50/10 text-slate-400'
                      : 'border-slate-100 bg-slate-50/50 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                    prep.checked ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-300 bg-white'
                  }`}>
                    {prep.checked && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                  </div>
                  <span className={`text-xs font-semibold leading-relaxed ${prep.checked ? 'line-through' : ''}`}>
                    {prep.text}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          {/* Steps */}
          {recipe.steps.length > 0 && (
            <Card padding="lg" className="border border-[#E5E7EB] bg-white shadow-soft-sm space-y-4">
              <h3 className="text-body-lg font-black text-slate-800 flex items-center gap-2">
                <ListIcon className="w-5 h-5" />
                Instructions
              </h3>
              <ol className="space-y-4">
                {recipe.steps.map(s => (
                  <li key={s.number} className="flex gap-4">
                    <span className="w-7 h-7 rounded-full bg-[#FFF7ED] text-[#F97316] text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                      {s.number}
                    </span>
                    <p className="text-sm text-slate-700 leading-relaxed font-medium">{s.step}</p>
                  </li>
                ))}
              </ol>
            </Card>
          )}
        </div>

        {/* Right: Ingredients */}
        <div className="lg:col-span-5">
          <Card padding="lg" className="border border-[#E5E7EB] bg-white shadow-soft-lg space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-headline-sm font-black text-slate-800">Ingredients</h2>
              <div className="flex items-center bg-slate-100 p-0.5 rounded-full text-slate-600">
                <button
                  onClick={() => setMeasurementUnit('metric')}
                  className={`px-3 py-1 text-[10px] font-bold rounded-full transition-all ${
                    measurementUnit === 'metric' ? 'bg-white shadow-soft-sm text-[#F97316]' : 'hover:text-slate-900'
                  }`}
                >
                  Metric
                </button>
                <button
                  onClick={() => setMeasurementUnit('utensils')}
                  className={`px-3 py-1 text-[10px] font-bold rounded-full transition-all ${
                    measurementUnit === 'utensils' ? 'bg-white shadow-soft-sm text-[#F97316]' : 'hover:text-slate-900'
                  }`}
                >
                  Utensils
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {recipe.ingredients.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0 text-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-50 text-slate-500 flex items-center justify-center shrink-0">
                      {ICON_CYCLE[idx % ICON_CYCLE.length]}
                    </div>
                    <span className="font-extrabold text-slate-700">{item.name}</span>
                  </div>
                  <span className="font-semibold text-slate-400">
                    {/* Scale by servings ratio if original amounts are numeric */}
                    {scaleFactor !== 1
                      ? (() => {
                          const match = item.amount.match(/^([\d.]+)\s*(.*)$/);
                          if (match) {
                            const scaled = Math.round(Number(match[1]) * scaleFactor * 10) / 10;
                            return `${scaled} ${match[2]}`.trim();
                          }
                          return item.amount;
                        })()
                      : item.amount}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-3 pt-4">
              <Button
                variant="primary"
                size="lg"
                onClick={() => navigate('/cooking', { state: { recipe } })}
                className="w-full font-bold bg-[#F97316] hover:bg-[#ea580c] text-white py-4"
                leftIcon={<Play className="w-4 h-4 fill-white" />}
              >
                Start Interactive Cooking
              </Button>

              <Button
                variant="secondary"
                size="lg"
                className="w-full font-bold py-4 text-slate-700 border-[#E5E7EB] hover:bg-slate-50"
                leftIcon={<CalendarIcon className="w-4 h-4" />}
              >
                Save to Planner
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
