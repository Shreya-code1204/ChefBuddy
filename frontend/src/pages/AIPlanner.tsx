import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Clock, ChefHat, CheckCircle2, RotateCcw } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card';
import { Input } from '../components/ui/Input';

interface RecipeOption {
  id: string;
  name: string;
  desc: string;
  time: string;
  difficulty: 'easy' | 'medium';
}

const SAMPLE_GENERATED: RecipeOption[] = [
  { id: '1', name: 'Golden Honey Garlic Salmon', desc: 'Sautéed salmon fillet finished in a pan with honey, lemon juice, and chopped garlic.', time: '20 mins', difficulty: 'medium' },
  { id: '2', name: 'Zesty Lemon Herb Pasta', desc: 'Fresh spaghetti tossed in olive oil, garlic, lemon zest, and fresh parsley.', time: '15 mins', difficulty: 'easy' },
  { id: '3', name: 'One-Pan Veggie Stir-Fry', desc: 'Crispy broccoli, bell peppers, and carrots sautéed in a light soy-sesame sauce.', time: '18 mins', difficulty: 'easy' },
];

export const AIPlanner = () => {
  const navigate = useNavigate();
  const [ingredients, setIngredients] = useState('');
  const [prepTime, setPrepTime] = useState('30');
  const [complexity, setComplexity] = useState<'easy' | 'medium'>('easy');

  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<RecipeOption[]>([]);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setResults([]);

    setTimeout(() => {
      // Filter or supply sample results
      setResults(SAMPLE_GENERATED);
      setIsLoading(false);
    }, 1500);
  };

  const handleClear = () => {
    setIngredients('');
    setPrepTime('30');
    setComplexity('easy');
    setResults([]);
  };

  return (
    <div className="space-y-8">
      
      {/* Page Header */}
      <div className="space-y-1">
        <h2 className="text-3xl font-extrabold text-slate-800 flex items-center gap-2">
          <Sparkles className="w-8 h-8 text-primary" /> AI Meal Planner
        </h2>
        <p className="text-slate-500 font-medium">ChefBuddy will create custom meal suggestions based on ingredients you already have.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Planner Settings Form */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Planner Criteria</CardTitle>
              <CardDescription>Tell us what is inside your fridge.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleGenerate} className="space-y-5">
                <Input
                  label="Ingredients I have"
                  placeholder="e.g., salmon, lemon, pasta, garlic"
                  value={ingredients}
                  onChange={(e) => setIngredients(e.target.value)}
                  description="Separate ingredients with commas."
                />

                <Input
                  label="Max prep time (minutes)"
                  type="number"
                  value={prepTime}
                  onChange={(e) => setPrepTime(e.target.value)}
                />

                <div className="space-y-2">
                  <span className="text-sm font-semibold text-slate-700 select-none px-1">
                    Coach Complexity
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {(['easy', 'medium'] as const).map((diff) => (
                      <button
                        key={diff}
                        type="button"
                        onClick={() => setComplexity(diff)}
                        className={`px-3 py-2.5 rounded-2xl border text-sm font-semibold capitalize transition-all duration-200
                          ${
                            complexity === diff
                              ? 'border-primary bg-primary-50 text-primary shadow-soft-sm'
                              : 'border-cream-300 bg-white text-slate-600 hover:bg-cream-50'
                          }`}
                      >
                        {diff}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-2 pt-2">
                  <Button type="submit" isLoading={isLoading} className="w-full">
                    Generate Cook Plan
                  </Button>
                  {(ingredients || results.length > 0) && (
                    <Button type="button" variant="outline" onClick={handleClear} className="w-full" leftIcon={<RotateCcw className="w-4 h-4" />}>
                      Reset Form
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Generated Plans list */}
        <div className="lg:col-span-2">
          <Card className="h-full flex flex-col justify-between">
            <div>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ChefHat className="w-5 h-5 text-primary" /> Generated Cooking Options
                </CardTitle>
                <CardDescription>
                  Click on any recipe below to enter details and start active cooking.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {isLoading ? (
                  <div className="flex flex-col items-center justify-center py-20 text-center gap-4">
                    <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                    <p className="text-sm text-slate-500 font-semibold">Consulting ChefBuddy database...</p>
                  </div>
                ) : results.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 text-center text-slate-400 gap-3 border-2 border-dashed border-cream-300/60 rounded-3xl">
                    <Sparkles className="w-12 h-12 stroke-[1.5] text-primary/40 animate-pulse" />
                    <p className="text-sm font-semibold">Enter your ingredients and press Generate.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {results.map((recipe) => (
                      <div 
                        key={recipe.id}
                        onClick={() => navigate('/recipe')}
                        className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-3xl bg-cream-50 hover:bg-cream-200/50 border border-cream-200/80 transition-all cursor-pointer shadow-soft-sm"
                      >
                        <div className="space-y-1.5 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-extrabold text-slate-800 text-base">{recipe.name}</h4>
                            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-primary-100 text-primary-700">
                              {recipe.difficulty}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 leading-relaxed">{recipe.desc}</p>
                        </div>
                        <div className="flex items-center gap-4 shrink-0 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-3 sm:pt-0 border-cream-200/40">
                          <span className="inline-flex items-center gap-1.5 text-xs text-slate-400 font-bold">
                            <Clock className="w-3.5 h-3.5" /> {recipe.time}
                          </span>
                          <Button variant="secondary" size="sm" className="bg-white">
                            Select
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </div>
            {results.length > 0 && (
              <CardFooter className="border-t-0 justify-start p-6 pt-0 text-xs text-slate-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Select any recipe to see preparation details and enter cooking mode.
              </CardFooter>
            )}
          </Card>
        </div>

      </div>

    </div>
  );
};
