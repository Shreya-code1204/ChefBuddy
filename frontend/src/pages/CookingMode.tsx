import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Flame, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle2, 
  RotateCcw,
  AlertOctagon,
  X,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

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
  const [isLocalPanicOpen, setIsLocalPanicOpen] = useState(false);
  const [selectedEmergency, setSelectedEmergency] = useState<string | null>(null);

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
    <div className="max-w-4xl mx-auto space-y-12 py-10 px-4 md:px-8">
      
      {/* Top Header bar with large spacing */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-6 pb-6 border-b border-cream-200/60">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/recipe')}
            className="flex items-center justify-center p-3 rounded-2xl bg-white border border-cream-300 hover:bg-cream-50 text-slate-500 hover:text-slate-800 transition shadow-soft-sm group"
          >
            <ChevronLeft className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
          </button>
          <div className="space-y-0.5">
            <span className="text-xs uppercase font-extrabold tracking-wider text-slate-400">Honey Garlic Salmon</span>
            <h2 className="text-xl font-black text-slate-800">Active Cook Session</h2>
          </div>
        </div>

        {/* Local prominent Panic Button */}
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => setIsLocalPanicOpen(true)}
          className="flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-2xl bg-error text-white font-extrabold text-sm shadow-soft-md shadow-error-500/10 cursor-pointer animate-pulse shrink-0"
        >
          <AlertOctagon className="w-5 h-5 fill-white/10" />
          EMERGENCY PANIC BUTTON
        </motion.button>
      </div>

      {isFinished ? (
        <Card className="text-center p-12 md:p-16 space-y-8 bg-white border-2 border-emerald-100 shadow-soft-lg rounded-3xl">
          <div className="inline-flex items-center justify-center p-6 bg-emerald-50 text-emerald-600 rounded-full animate-bounce">
            <CheckCircle2 className="w-16 h-16 stroke-[1.5]" />
          </div>
          
          <div className="space-y-3">
            <h3 className="text-4xl font-black text-slate-800 tracking-tight">Magnificent Job! 🏆</h3>
            <p className="text-lg text-slate-500 font-medium max-w-lg mx-auto leading-relaxed">
              You completed cooking the Golden Honey Garlic Salmon successfully and without any kitchen emergencies.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6 max-w-sm mx-auto">
            <Button variant="primary" size="lg" className="w-full" onClick={() => navigate('/dashboard')} rightIcon={<ChevronRight className="w-5 h-5" />}>
              Go to Dashboard
            </Button>
            <Button variant="outline" size="lg" className="w-full" onClick={handleRestart} leftIcon={<RotateCcw className="w-5 h-5" />}>
              Cook Again
            </Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-8">
          
          {/* Progress Indicator */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm font-bold uppercase tracking-widest text-slate-400">
              <span>Cooking progress</span>
              <span>Step {currentStep + 1} of {STEPS.length}</span>
            </div>
            <div className="h-4 w-full bg-cream-300 rounded-full overflow-hidden shadow-inner p-0.5">
              <div 
                className="h-full bg-primary transition-all duration-300 rounded-full shadow-soft-sm" 
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>

          {/* Giant visual card - very readable, lots of whitespace */}
          <Card className="p-8 md:p-12 bg-white border border-cream-200/80 rounded-[32px] shadow-soft-md space-y-10 relative overflow-hidden">
            {/* Top corner detail */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary-50/50 rounded-bl-[120px] flex items-center justify-center text-primary-400 pl-8 pb-8">
              <Flame className="w-10 h-10 opacity-30" />
            </div>

            <div className="space-y-6">
              <span className="inline-flex items-center gap-1.5 text-xs uppercase font-extrabold tracking-widest text-primary px-4 py-1.5 rounded-full bg-primary-50">
                <Zap className="w-3.5 h-3.5 fill-primary/10" />
                {STEPS[currentStep].title}
              </span>
              <h3 className="text-3xl md:text-4xl font-black text-slate-800 tracking-tight leading-tight">
                {STEPS[currentStep].title}
              </h3>
              
              {/* Giant Instruction Text */}
              <p className="text-xl md:text-2xl text-slate-600 font-semibold leading-relaxed pt-2 max-w-3xl">
                {STEPS[currentStep].desc}
              </p>
            </div>

            {/* Expanded tip box */}
            <div className="p-5 md:p-6 rounded-2xl bg-cream-50 border border-cream-200 text-sm md:text-base font-semibold text-slate-500 leading-relaxed shadow-soft-sm">
              {STEPS[currentStep].tip}
            </div>

            {/* Giant Navigation Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-6 border-t border-cream-100">
              <Button
                variant="secondary"
                size="lg"
                onClick={handlePrev}
                disabled={currentStep === 0}
                className="py-4 px-8 text-base shadow-soft-sm"
                leftIcon={<ChevronLeft className="w-5 h-5" />}
              >
                Previous Step
              </Button>

              <Button
                variant={currentStep === STEPS.length - 1 ? 'success' : 'primary'}
                size="lg"
                onClick={handleNext}
                className="py-4 px-8 text-base shadow-soft-sm"
                rightIcon={<ChevronRight className="w-5 h-5" />}
              >
                {currentStep === STEPS.length - 1 ? 'Finish & Serve' : 'Next Step'}
              </Button>
            </div>
          </Card>

        </div>
      )}

      {/* Local Panic Modal Overlay */}
      <AnimatePresence>
        {isLocalPanicOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white border-4 border-error rounded-3xl p-6 md:p-8 max-w-xl w-full shadow-soft-lg space-y-6"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-error-50 text-error rounded-2xl animate-bounce">
                    <AlertOctagon className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-error">PANIC ASSISTANCE</h3>
                    <p className="text-sm text-slate-500 font-semibold">Immediate recovery guidelines</p>
                  </div>
                </div>
                <button 
                  onClick={() => { setIsLocalPanicOpen(false); setSelectedEmergency(null); }} 
                  className="p-2 hover:bg-cream-200 rounded-xl transition"
                >
                  <X className="w-6 h-6 text-slate-400" />
                </button>
              </div>

              {!selectedEmergency ? (
                <div className="space-y-4">
                  <p className="text-slate-600 font-semibold leading-relaxed">
                    Select your kitchen emergency below for stress-free guide steps:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <button 
                      onClick={() => setSelectedEmergency('grease_fire')} 
                      className="p-5 bg-error-50 hover:bg-error border border-error-100 hover:text-white rounded-2xl text-left transition shadow-soft-sm text-error font-extrabold text-base flex flex-col justify-between h-28"
                    >
                      <span className="text-2xl">🔥</span>
                      <span>Grease Fire!</span>
                    </button>
                    <button 
                      onClick={() => setSelectedEmergency('boil_over')} 
                      className="p-5 bg-primary-50 hover:bg-primary border border-primary-100 hover:text-white rounded-2xl text-left transition shadow-soft-sm text-primary font-extrabold text-base flex flex-col justify-between h-28"
                    >
                      <span className="text-2xl">💧</span>
                      <span>Pot Boiling Over</span>
                    </button>
                    <button 
                      onClick={() => setSelectedEmergency('smoke')} 
                      className="p-5 bg-orange-50 hover:bg-orange-500 hover:text-white border border-orange-100 rounded-2xl text-left transition shadow-soft-sm text-orange-700 font-extrabold text-base flex flex-col justify-between h-28"
                    >
                      <span className="text-2xl">💨</span>
                      <span>Smoke & Burning</span>
                    </button>
                    <button 
                      onClick={() => setSelectedEmergency('cut')} 
                      className="p-5 bg-red-50 hover:bg-red-500 hover:text-white border border-red-100 rounded-2xl text-left transition shadow-soft-sm text-red-700 font-extrabold text-base flex flex-col justify-between h-28"
                    >
                      <span className="text-2xl">🩹</span>
                      <span>Cut / First Aid</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-5 bg-slate-50 p-6 rounded-2xl border border-slate-200">
                  <h4 className="font-extrabold text-lg text-slate-800 capitalize flex items-center gap-2">
                    {selectedEmergency.replace('_', ' ')} Guide:
                  </h4>
                  
                  {selectedEmergency === 'grease_fire' && (
                    <ul className="list-disc pl-5 space-y-3 text-sm md:text-base text-slate-700 font-semibold leading-relaxed">
                      <li className="text-error font-extrabold">🚨 DO NOT USE WATER! Water causes grease fires to explode.</li>
                      <li>Turn off the stove burner immediately.</li>
                      <li>Smother the flames by sliding a metal pan lid or baking sheet over it.</li>
                      <li>Dump a large amount of baking soda or salt on it if lid is unavailable.</li>
                    </ul>
                  )}
                  {selectedEmergency === 'boil_over' && (
                    <ul className="list-disc pl-5 space-y-3 text-sm md:text-base text-slate-700 font-semibold leading-relaxed">
                      <li>Remove the pot from the active hot stove eye immediately.</li>
                      <li>Turn off the heat burner.</li>
                      <li>Lay a wooden spoon flat across the top of the boiling pot to break surface bubbles.</li>
                    </ul>
                  )}
                  {selectedEmergency === 'smoke' && (
                    <ul className="list-disc pl-5 space-y-3 text-sm md:text-base text-slate-700 font-semibold leading-relaxed">
                      <li>Turn off the heat source immediately.</li>
                      <li>Move the pan/pot to a cool, heat-safe surface.</li>
                      <li>Open windows and turn on the kitchen ventilation fan.</li>
                      <li>Do not stir the contents to avoid mixing burnt flavors.</li>
                    </ul>
                  )}
                  {selectedEmergency === 'cut' && (
                    <ul className="list-disc pl-5 space-y-3 text-sm md:text-base text-slate-700 font-semibold leading-relaxed">
                      <li>Hold pressure directly on the cut with a clean cloth or napkin.</li>
                      <li>Raise your hand above your heart to slow down the bleeding.</li>
                      <li>Rinse with cold water, apply disinfectant, and wrap with a bandage.</li>
                    </ul>
                  )}

                  <div className="flex gap-3 pt-2">
                    <Button 
                      variant="secondary" 
                      className="w-full py-3" 
                      onClick={() => setSelectedEmergency(null)}
                    >
                      Back to Emergencies
                    </Button>
                    <Button 
                      variant="success"
                      className="w-full py-3" 
                      leftIcon={<ShieldCheck className="w-4 h-4" />}
                      onClick={() => { setIsLocalPanicOpen(false); setSelectedEmergency(null); }}
                    >
                      Under Control
                    </Button>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
