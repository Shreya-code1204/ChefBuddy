import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Flame, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle2, 
  RotateCcw
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardFooter } from '../components/ui/Card';

const STEPS = [
  {
    title: 'Prep & Seasoning',
    desc: 'Pat the salmon fillets dry with paper towels. Generously season both sides with a pinch of salt and black pepper.',
    tip: '💡 Drying the skin helps get a much crispier sear and prevents it from sticking to the pan.',
  },
  {
    title: 'Searing the Skin',
    desc: 'Heat olive oil in a skillet over medium-high heat. Once hot, place the salmon fillets skin-side down. Sear for 4-5 minutes without moving them.',
    tip: '💡 Press down gently with a spatula during the first 30 seconds to prevent the fillet from curling up.',
  },
  {
    title: 'Flipping & Flavor Glaze',
    desc: 'Flip the salmon carefully. Reduce the stove heat to medium. Add the minced garlic, soy sauce, fresh lemon juice, and honey around the salmon in the pan.',
    tip: '🔥 Lower the heat to medium so the honey glaze caramelizes instead of burning.',
  },
  {
    title: 'Basting & Completion',
    desc: 'Spoon the bubbling honey garlic glaze over the top of the salmon fillets continuously for 3-4 minutes, until the salmon is cooked through and flaky.',
    tip: '💡 Basting keeps the fish moist and ensures the glaze is fully infused on all sides.',
  },
];

export const CookingMode = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      setIsFinished(true);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleRestart = () => {
    setCurrentStep(0);
    setIsFinished(false);
  };

  const progressPercentage = ((currentStep + 1) / STEPS.length) * 100;

  return (
    <div className="max-w-3xl mx-auto space-y-8 py-4">
      
      {/* Header back link */}
      <div className="flex items-center justify-between">
        <button 
          onClick={() => navigate('/recipe')}
          className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800 transition"
        >
          <ChevronLeft className="w-4 h-4" /> Back to Overview
        </button>
        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
          Active Cooking Session
        </span>
      </div>

      {isFinished ? (
        <Card className="text-center p-8 space-y-6">
          <div className="inline-flex items-center justify-center p-4 bg-emerald-50 text-emerald-600 rounded-full animate-bounce">
            <CheckCircle2 className="w-14 h-14" />
          </div>
          
          <div className="space-y-2">
            <h3 className="text-3xl font-black text-slate-800">Chef Level Achieved! 🏆</h3>
            <p className="text-slate-500 font-medium max-w-md mx-auto leading-relaxed">
              Congratulations! You completed cooking the Golden Honey Garlic Salmon safely and stress-free.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
            <Button variant="primary" onClick={() => navigate('/dashboard')} rightIcon={<ChevronRight className="w-4 h-4" />}>
              Go to Dashboard
            </Button>
            <Button variant="outline" onClick={handleRestart} leftIcon={<RotateCcw className="w-4 h-4" />}>
              Cook Again
            </Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-6">
          
          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400">
              <span>Progress</span>
              <span>Step {currentStep + 1} of {STEPS.length}</span>
            </div>
            <div className="h-3 w-full bg-cream-300 rounded-full overflow-hidden shadow-inner">
              <div 
                className="h-full bg-primary transition-all duration-300 rounded-full" 
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>

          {/* Core instruction step card */}
          <Card className="p-6 md:p-8 space-y-6 relative overflow-hidden">
            {/* Small corner detail */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-primary-50 rounded-bl-[100px] flex items-center justify-center text-primary-400 pl-6 pb-6">
              <Flame className="w-8 h-8 opacity-40" />
            </div>

            <div className="space-y-6 pr-6">
              <span className="text-[10px] uppercase font-black tracking-widest text-primary px-3 py-1 rounded-full bg-primary-50">
                {STEPS[currentStep].title}
              </span>
              <h3 className="text-2xl md:text-3xl font-extrabold text-slate-800 leading-tight">
                {STEPS[currentStep].title}
              </h3>
              <p className="text-base md:text-lg text-slate-600 font-medium leading-relaxed">
                {STEPS[currentStep].desc}
              </p>
            </div>

            {/* Tip box */}
            <div className="p-4 rounded-2xl bg-cream-50 border border-cream-200 text-xs font-semibold text-slate-500 leading-relaxed">
              {STEPS[currentStep].tip}
            </div>

            {/* Navigation buttons */}
            <CardFooter className="flex items-center justify-between border-t-0 p-0 pt-4">
              <Button
                variant="secondary"
                onClick={handlePrev}
                disabled={currentStep === 0}
                leftIcon={<ChevronLeft className="w-4 h-4" />}
              >
                Prev Step
              </Button>

              <Button
                variant={currentStep === STEPS.length - 1 ? 'success' : 'primary'}
                onClick={handleNext}
                rightIcon={<ChevronRight className="w-4 h-4" />}
              >
                {currentStep === STEPS.length - 1 ? 'Finish!' : 'Next Step'}
              </Button>
            </CardFooter>
          </Card>

        </div>
      )}

    </div>
  );
};
