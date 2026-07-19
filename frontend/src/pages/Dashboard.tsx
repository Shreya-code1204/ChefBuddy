import { useNavigate } from 'react-router-dom';
import { 
  Flame, 
  Utensils, 
  Sparkles, 
  Clock, 
  Award, 
  BookOpen, 
  TrendingUp, 
  ChevronRight,
  Heart
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

export const Dashboard = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-8">
      
      {/* Welcome banner */}
      <section className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-3xl shadow-soft-md">
        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Welcome back, Chef! 🍳</h2>
          <p className="text-sm text-primary-100 font-medium">Ready to cook something delicious and stress-free today?</p>
        </div>
        <Button 
          variant="secondary"
          onClick={() => navigate('/planner')}
          leftIcon={<Sparkles className="w-4 h-4 text-primary" />}
        >
          Plan Meals
        </Button>
      </section>

      {/* Grid: Daily Recommendation + Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Recommended Recipe */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
            <Flame className="w-5 h-5 text-primary" /> Today's Recommendation
          </h3>
          <Card className="flex flex-col md:flex-row gap-6 p-6 items-center">
            {/* Image Placeholder */}
            <div className="w-full md:w-44 h-44 rounded-2xl bg-primary-50 border border-primary-100 flex flex-col items-center justify-center text-primary-600 gap-2 shrink-0">
              <Utensils className="w-12 h-12 stroke-[1.5]" />
              <span className="text-xs font-bold uppercase tracking-widest text-primary-700">Honey Salmon</span>
            </div>

            {/* Recipe Details */}
            <div className="flex-1 space-y-4 w-full">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                    Dinner Challenge
                  </span>
                  <div className="flex gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400">
                      <Clock className="w-3.5 h-3.5" /> 20 min
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400">
                      <Award className="w-3.5 h-3.5" /> Medium
                    </span>
                  </div>
                </div>
                <h4 className="text-xl font-bold text-slate-800">Golden Honey Garlic Salmon</h4>
                <p className="text-sm text-slate-500 leading-relaxed">
                  A perfect, beginner-friendly glazed salmon cooked with minimal pots and a quick, foolproof pan-sear method.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button 
                  variant="primary" 
                  size="sm"
                  onClick={() => navigate('/recipe')}
                  rightIcon={<ChevronRight className="w-4 h-4" />}
                >
                  View Cooking Guide
                </Button>
                <Button variant="ghost" size="sm" className="text-slate-400 hover:text-red-500">
                  <Heart className="w-4 h-4 mr-1.5" /> Bookmark
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Stats Column */}
        <div className="space-y-4">
          <h3 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-500" /> Stats & Safety
          </h3>
          <Card className="h-[238px] flex flex-col justify-between p-6">
            <div className="space-y-3">
              <h4 className="font-extrabold text-sm text-slate-500 uppercase tracking-widest">Monthly Streak</h4>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-black text-slate-800">12</span>
                <span className="text-sm text-slate-400 font-bold">meals cooked</span>
              </div>
            </div>
            <div className="pt-4 border-t border-cream-100 flex items-center justify-between text-sm">
              <span className="text-slate-500 font-medium">Emergency-free rate:</span>
              <span className="font-extrabold text-emerald-600 px-2 py-0.5 rounded-full bg-emerald-50">100% Safe</span>
            </div>
            <div className="pt-2 flex items-center justify-between text-sm">
              <span className="text-slate-500 font-medium">Difficulty Level:</span>
              <span className="font-extrabold text-indigo-600">Beginner Chef</span>
            </div>
          </Card>
        </div>

      </div>

      {/* Kitchen Tips & Helper Grid */}
      <section className="space-y-4">
        <h3 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-emerald-500" /> Kitchen Wisdom
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-5 bg-cream-50/50">
            <h4 className="font-extrabold text-slate-800 text-sm mb-1.5">💡 Mise en Place is Your Best Friend</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Before turning on the heat, chop, measure, and assemble all ingredients in bowls. This prevents food burning while you scramble to locate condiments or spices.
            </p>
          </Card>
          <Card className="p-5 bg-cream-50/50">
            <h4 className="font-extrabold text-slate-800 text-sm mb-1.5">🧑‍🚒 Panic Mode Available</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              If something starts smoking or boils over, don't worry! Tap the pulsing red **PANIC MODE** button in the sidebar to get immediate recovery instructions.
            </p>
          </Card>
        </div>
      </section>

    </div>
  );
};
