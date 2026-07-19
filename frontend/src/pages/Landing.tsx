import { useNavigate } from 'react-router-dom';
import { ChefHat, Sparkles, Flame, ShieldCheck } from 'lucide-react';
import { Button } from '../components/ui/Button';

export const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-cream-100 flex flex-col justify-between p-6 relative overflow-hidden">
      
      {/* Background blobs for premium glassmorphism/gradient effect */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-primary-100/40 filter blur-3xl -z-10" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[450px] h-[450px] rounded-full bg-emerald-100/30 filter blur-3xl -z-10" />

      {/* Top Navbar */}
      <header className="max-w-6xl mx-auto w-full flex items-center justify-between py-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-primary-50 rounded-xl text-primary">
            <ChefHat className="w-5 h-5" />
          </div>
          <span className="font-extrabold text-lg tracking-tight text-slate-800">ChefBuddy</span>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-4xl mx-auto w-full flex flex-col items-center text-center my-auto py-12 space-y-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-50 rounded-full text-primary text-sm font-semibold shadow-soft-sm">
          <Sparkles className="w-4 h-4" />
          <span>AI-Powered Cooking Assistant</span>
        </div>

        <h1 className="text-5xl sm:text-6xl font-black text-slate-800 tracking-tight leading-none max-w-2xl">
          Cook with confidence, coached by <span className="text-primary">AI</span>.
        </h1>

        <p className="text-lg sm:text-xl text-slate-500 font-medium leading-relaxed max-w-xl">
          ChefBuddy is your personalized cooking companion. Avoid burnt meals, manage recipes, and recover from kitchen accidents in real-time.
        </p>

        <div className="pt-4">
          <Button 
            variant="primary" 
            size="lg" 
            onClick={() => navigate('/dashboard')}
            rightIcon={<Flame className="w-5 h-5 fill-white/20" />}
          >
            Enter Kitchen Dashboard
          </Button>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-16 w-full max-w-3xl">
          <div className="bg-white/80 backdrop-blur border border-cream-200/60 rounded-2xl p-5 shadow-soft-sm space-y-2 text-left">
            <h3 className="font-extrabold text-slate-800 text-base">🤖 AI Cooking Coach</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Step-by-step interactive guidance custom-tailored to your kitchen appliances.
            </p>
          </div>
          <div className="bg-white/80 backdrop-blur border border-cream-200/60 rounded-2xl p-5 shadow-soft-sm space-y-2 text-left">
            <h3 className="font-extrabold text-slate-800 text-base">🚨 Real-time Emergency Help</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Activate Panic Mode for immediate, stress-free instructions during boiling or smoke incidents.
            </p>
          </div>
          <div className="bg-white/80 backdrop-blur border border-cream-200/60 rounded-2xl p-5 shadow-soft-sm space-y-2 text-left">
            <h3 className="font-extrabold text-slate-800 text-base">📅 Instant Meal Planner</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Answer a few questions and generate a full calendar plan for your weekly meals.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-6xl mx-auto w-full text-center text-xs text-slate-400 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-cream-200/20">
        <span>ChefBuddy &copy; 2026. All rights reserved.</span>
        <div className="flex items-center gap-1 text-slate-400 font-semibold">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>Beginner-Safe Interface Guaranteed</span>
        </div>
      </footer>

    </div>
  );
};
