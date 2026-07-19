import React, { useState } from 'react';
import { 
  ChefHat, 
  Sparkles, 
  BookOpen, 
  Flame, 
  Utensils, 
  Search, 
  Plus, 
  Heart, 
  Check, 
  RotateCcw
} from 'lucide-react';
import { Button } from './components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from './components/ui/Card';
import { Input } from './components/ui/Input';

function App() {
  // Showcase interactive states
  const [recipeName, setRecipeName] = useState('');
  const [recipeError, setRecipeError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [customRecipes, setCustomRecipes] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');

  const handleAddRecipe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipeName.trim()) {
      setRecipeError('Please enter a recipe name before adding.');
      return;
    }
    if (recipeName.length < 3) {
      setRecipeError('Recipe name must be at least 3 characters long.');
      return;
    }

    setRecipeError('');
    setIsLoading(true);

    // Simulate AI generation delay
    setTimeout(() => {
      setCustomRecipes((prev) => [recipeName, ...prev]);
      setRecipeName('');
      setIsLoading(false);
    }, 1200);
  };

  const handleReset = () => {
    setCustomRecipes([]);
    setRecipeName('');
    setRecipeError('');
  };

  return (
    <div className="min-h-screen bg-cream-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-12">
        
        {/* Header Section */}
        <header className="text-center space-y-4 max-w-2xl mx-auto">
          <div className="inline-flex items-center justify-center p-3 bg-primary-50 rounded-3xl text-primary animate-pulse">
            <ChefHat className="w-10 h-10" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-800 tracking-tight">
            ChefBuddy <span className="text-primary font-medium font-sans">Design System</span>
          </h1>
          <p className="text-lg text-slate-500 font-normal leading-relaxed">
            Beginner-first, minimal clutter UI components built with React, Vite, Tailwind CSS, Lucide React, and Framer Motion.
          </p>
        </header>

        <hr className="border-cream-300/40" />

        {/* 1. Brand Guidelines & Palettes */}
        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-primary" /> Brand Palette & Typography
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <div className="h-24 rounded-2xl bg-primary mb-4 flex items-end p-3 text-white font-bold text-sm">
                Warm Orange (Primary)
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-slate-800 text-sm">#EA580C</p>
                <p className="text-xs text-slate-400">Used for primary actions, branding highlights, and core brand identifiers.</p>
              </div>
            </Card>
            <Card>
              <div className="h-24 rounded-2xl bg-cream border border-cream-200 mb-4 flex items-end p-3 text-slate-700 font-bold text-sm">
                Soft Cream (Background)
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-slate-800 text-sm">#FDFBF7</p>
                <p className="text-xs text-slate-400">Used for body backgrounds, cards, layouts, and to provide a clean, warm look.</p>
              </div>
            </Card>
            <Card>
              <div className="h-24 rounded-2xl bg-success mb-4 flex items-end p-3 text-white font-bold text-sm">
                Success Green
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-slate-800 text-sm">#10B981</p>
                <p className="text-xs text-slate-400">Used for successful steps, badges, system confirmations, and complete states.</p>
              </div>
            </Card>
            <Card>
              <div className="h-24 rounded-2xl bg-error mb-4 flex items-end p-3 text-white font-bold text-sm">
                Soft Red (Error)
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-slate-800 text-sm">#EF4444</p>
                <p className="text-xs text-slate-400">Used for form validations, alerts, dangerous interactions, and error statements.</p>
              </div>
            </Card>
          </div>
        </section>

        {/* 2. Interactive Simulation Section */}
        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Flame className="w-6 h-6 text-primary" /> Beginner-First UX Showcase
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Input & Form Controls */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>AI Recipe Generator Coach</CardTitle>
                  <CardDescription>
                    Enter a recipe you want to make, and our AI cooking coach will guide you through the process step-by-step.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <form onSubmit={handleAddRecipe} className="space-y-4">
                    <Input
                      label="What do you want to cook today?"
                      placeholder="e.g., Chocolate Chip Cookies, Creamy Pesto Pasta"
                      value={recipeName}
                      onChange={(e) => {
                        setRecipeName(e.target.value);
                        if (recipeError) setRecipeError('');
                      }}
                      error={recipeError}
                      description="Enter any dish name. The AI cooking coach supports 1,000+ cuisines."
                    />

                    {/* Difficulty selector (Custom Radio) */}
                    <div className="space-y-2">
                      <span className="text-sm font-semibold text-slate-700 select-none px-1">
                        Select Coach Complexity
                      </span>
                      <div className="grid grid-cols-3 gap-3">
                        {(['easy', 'medium', 'hard'] as const).map((diff) => (
                          <button
                            key={diff}
                            type="button"
                            onClick={() => setDifficulty(diff)}
                            className={`px-4 py-3 rounded-2xl border text-sm font-medium capitalize transition-all duration-200
                              ${
                                difficulty === diff
                                  ? 'border-primary bg-primary-50/50 text-primary shadow-soft-sm'
                                  : 'border-cream-300 bg-white text-slate-600 hover:bg-cream-50'
                              }`}
                          >
                            {diff}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-3 pt-2">
                      <Button
                        type="submit"
                        isLoading={isLoading}
                        leftIcon={<Plus className="w-5 h-5" />}
                        className="flex-1"
                      >
                        Generate AI Coach Plan
                      </Button>
                      
                      {customRecipes.length > 0 && (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleReset}
                          leftIcon={<RotateCcw className="w-5 h-5" />}
                        >
                          Clear
                        </Button>
                      )}
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>

            {/* Live Output list */}
            <div>
              <Card className="h-full flex flex-col justify-between">
                <div>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BookOpen className="w-5 h-5 text-primary" /> Active Coach Plans
                    </CardTitle>
                    <CardDescription>
                      List of AI-generated recipe instructions currently loaded.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {customRecipes.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-12 text-center text-slate-400 gap-3">
                        <Utensils className="w-12 h-12 stroke-[1.5]" />
                        <p className="text-sm">No recipes added yet. Try generating your first plan!</p>
                      </div>
                    ) : (
                      <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                        {customRecipes.map((recipe, index) => (
                          <div 
                            key={index} 
                            className="flex items-center justify-between p-3 rounded-2xl bg-cream-200/50 border border-cream-300/30 text-sm text-slate-700"
                          >
                            <span className="font-semibold truncate max-w-[150px]">{recipe}</span>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-primary-100 text-primary-700">
                                {difficulty}
                              </span>
                              <Check className="w-4 h-4 text-success" />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </div>
                {customRecipes.length > 0 && (
                  <CardFooter className="justify-center border-t-0 p-0 pt-3">
                    <span className="text-xs text-slate-400">Showing last {customRecipes.length} generated plans</span>
                  </CardFooter>
                )}
              </Card>
            </div>
          </div>
        </section>

        {/* 3. Button Component Specs */}
        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Utensils className="w-6 h-6 text-primary" /> Button Variants & Sizes
          </h2>
          <Card>
            <div className="space-y-8">
              {/* Variants row */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Style Variants</h3>
                <div className="flex flex-wrap gap-4">
                  <Button variant="primary">Primary (Orange)</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="ghost">Ghost</Button>
                  <Button variant="success">Success (Green)</Button>
                  <Button variant="error">Error (Red)</Button>
                </div>
              </div>

              {/* Sizes and Icons row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Sizes</h3>
                  <div className="flex flex-wrap items-center gap-4">
                    <Button size="sm" variant="primary">Small (sm)</Button>
                    <Button size="md" variant="primary">Medium (md)</Button>
                    <Button size="lg" variant="primary">Large (lg)</Button>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">States & Icons</h3>
                  <div className="flex flex-wrap gap-4">
                    <Button isLoading variant="primary">Loading State</Button>
                    <Button disabled variant="primary">Disabled State</Button>
                    <Button variant="secondary" leftIcon={<Search className="w-4 h-4" />}>
                      Search Icon
                    </Button>
                    <Button variant="outline" rightIcon={<Heart className="w-4 h-4 text-red-500 fill-red-500" />}>
                      Fave
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </section>

        {/* 4. Input Component Specs */}
        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Search className="w-6 h-6 text-primary" /> Input Component States
          </h2>
          <Card>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Input
                label="Standard Input"
                placeholder="Basic placeholder..."
                description="This is standard metadata description."
              />
              <Input
                label="Input with Error"
                placeholder="Invalid value..."
                defaultValue="invalid_email"
                error="Please enter a valid email address."
              />
              <Input
                label="Disabled Input"
                placeholder="Locked field..."
                disabled
                description="This field is currently disabled and read-only."
              />
            </div>
          </Card>
        </section>

        {/* Footer */}
        <footer className="text-center text-xs text-slate-400 py-8">
          ChefBuddy AI Cooking Coach System &copy; 2026. All rights reserved.
        </footer>

      </div>
    </div>
  );
}

export default App;
