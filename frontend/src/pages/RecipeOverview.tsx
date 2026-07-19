import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Clock, 
  Award, 
  Check, 
  ChevronRight, 
  Heart, 
  ChefHat
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card';

const INGREDIENTS = [
  '2 fresh Salmon fillets (skin-on preferred)',
  '3 cloves Garlic, finely minced',
  '3 tbsp Honey',
  '2 tbsp Soy sauce (low-sodium)',
  '1 tbsp Lemon juice (freshly squeezed)',
  '1 tbsp Olive oil',
  '1 pinch Salt & black pepper',
];

export const RecipeOverview = () => {
  const navigate = useNavigate();
  const [checkedIngredients, setCheckedIngredients] = useState<Record<number, boolean>>({});
  const [isSaved, setIsSaved] = useState(false);

  const toggleIngredient = (idx: number) => {
    setCheckedIngredients((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  const totalIngredientsChecked = Object.values(checkedIngredients).filter(Boolean).length;
  const isMiseEnPlaceReady = totalIngredientsChecked === INGREDIENTS.length;

  return (
    <div className="space-y-8">
      
      {/* Back to dashboard links / page title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-primary-100 text-primary-700">
              Active Dish
            </span>
          </div>
          <h2 className="text-3xl font-extrabold text-slate-800">Golden Honey Garlic Salmon</h2>
          <p className="text-slate-500 font-medium">Sweet, savory, and ready in 20 minutes flat.</p>
        </div>

        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setIsSaved(!isSaved)}
            leftIcon={<Heart className={`w-4 h-4 ${isSaved ? 'text-red-500 fill-red-500' : 'text-slate-400'}`} />}
          >
            {isSaved ? 'Saved to Bookmarks' : 'Save Recipe'}
          </Button>
        </div>
      </div>

      {/* Grid: Recipe metadata & Ingredients */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Core Recipe info card */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="p-6 space-y-6">
            {/* Visual Cover */}
            <div className="h-44 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 flex flex-col items-center justify-center text-white gap-2 shadow-soft-sm">
              <ChefHat className="w-16 h-16 stroke-[1.5]" />
              <span className="text-xs uppercase font-extrabold tracking-widest bg-white/20 px-3 py-1 rounded-full">ChefBuddy Select</span>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-3 border-y border-cream-200/60 py-4">
              <div className="text-center space-y-1">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">Prep</span>
                <span className="font-extrabold text-slate-800 text-sm flex items-center justify-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-primary" /> 10m
                </span>
              </div>
              <div className="text-center space-y-1 border-x border-cream-200/60">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">Cook</span>
                <span className="font-extrabold text-slate-800 text-sm flex items-center justify-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-primary" /> 10m
                </span>
              </div>
              <div className="text-center space-y-1">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">Level</span>
                <span className="font-extrabold text-slate-800 text-sm flex items-center justify-center gap-1">
                  <Award className="w-3.5 h-3.5 text-primary" /> Medium
                </span>
              </div>
            </div>

            {/* Kitchen appliances required */}
            <div className="space-y-3">
              <h4 className="font-extrabold text-slate-800 text-sm uppercase tracking-wider">Required Tools:</h4>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-xl bg-cream-200 text-slate-700 text-xs font-semibold">Stove</span>
                <span className="px-3 py-1 rounded-xl bg-cream-200 text-slate-700 text-xs font-semibold">Skillet / Pan</span>
                <span className="px-3 py-1 rounded-xl bg-cream-200 text-slate-700 text-xs font-semibold">Measuring Spoons</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Ingredients & Prep Check list */}
        <div className="lg:col-span-2">
          <Card className="h-full flex flex-col justify-between">
            <div>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Ingredients Checklist</CardTitle>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-cream-200 text-slate-600">
                    {totalIngredientsChecked} / {INGREDIENTS.length} Checked
                  </span>
                </div>
                <CardDescription>
                  Perform your **Mise en Place**: chop, measure, and check off each ingredient before you start heating the stove.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {INGREDIENTS.map((item, idx) => {
                  const isChecked = !!checkedIngredients[idx];
                  return (
                    <div 
                      key={idx}
                      onClick={() => toggleIngredient(idx)}
                      className={`flex items-center gap-3.5 p-4 rounded-2xl border transition-all cursor-pointer select-none
                        ${isChecked 
                          ? 'border-emerald-500 bg-emerald-50/20 text-slate-500' 
                          : 'border-cream-300 bg-white text-slate-700 hover:bg-cream-50'}`}
                    >
                      <div className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors
                        ${isChecked 
                          ? 'border-emerald-500 bg-emerald-500 text-white' 
                          : 'border-cream-400 bg-white'}`}
                      >
                        {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                      <span className={`text-sm font-medium ${isChecked ? 'line-through' : ''}`}>
                        {item}
                      </span>
                    </div>
                  );
                })}
              </CardContent>
            </div>

            <CardFooter className="flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mt-6 border-t border-cream-100 p-6 pt-4 bg-cream-50/50 rounded-b-3xl">
              <p className="text-xs text-slate-500 font-semibold leading-normal max-w-sm">
                {isMiseEnPlaceReady 
                  ? "👍 Perfect! Your ingredients are prepped. You are ready to start Cooking Mode."
                  : "💡 We recommend prepping all ingredients before launching Cooking Mode."
                }
              </p>
              <Button 
                variant={isMiseEnPlaceReady ? 'success' : 'primary'}
                className="shadow-soft-sm font-bold text-sm"
                onClick={() => navigate('/cooking')}
                rightIcon={<ChevronRight className="w-4 h-4" />}
              >
                Start Cooking Mode
              </Button>
            </CardFooter>
          </Card>
        </div>

      </div>

    </div>
  );
};
