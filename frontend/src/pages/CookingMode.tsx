import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Mic,
  MicOff,
  Volume2,
  Star,
  Camera,
  LayoutGrid,
} from 'lucide-react';
import {
  AlertIcon,
  ClockIcon,
  FlameIcon,
  HeartIcon,
  ChefHatIcon,
  LightbulbIcon,
} from '../components/icons/ChefIcons';
import { Button, Card } from '../components/common';
import { PanicPanel } from '../components/ui/PanicPanel';

const STEPS = [
  {
    title: 'Prep & Seasoning',
    desc: 'Pat the salmon fillets dry with paper towels. Generously season both sides with a pinch of salt and black pepper.',
    tip: 'Drying the skin helps get a much crispier sear and prevents it from sticking to the pan.',
    duration: 120,
  },
  {
    title: 'Searing the Skin',
    desc: 'Heat olive oil in a skillet over medium-high heat. Once hot, place the salmon fillets skin-side down. Sear for 4-5 minutes without moving them.',
    tip: 'Press down gently with a spatula during the first 30 seconds to prevent the fillet from curling up.',
    duration: 300,
  },
  {
    title: 'Flipping & Flavor Glaze',
    desc: 'Flip the salmon carefully. Reduce the stove heat to medium. Add the minced garlic, soy sauce, fresh lemon juice, and honey around the salmon in the pan.',
    tip: 'Lower the heat to medium so the honey glaze caramelizes instead of burning.',
    duration: 180,
  },
  {
    title: 'Basting & Completion',
    desc: 'Spoon the bubbling honey garlic glaze over the top of the salmon fillets continuously for 3-4 minutes, until the salmon is cooked through and flaky.',
    tip: 'Basting keeps the fish moist and ensures the glaze is fully infused on all sides.',
    duration: 240,
  },
];

export const CookingMode = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [isPanicOpen, setIsPanicOpen] = useState(false);
  const [isVoiceListening, setIsVoiceListening] = useState(false);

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

  const progressPercentage = ((currentStep + 1) / STEPS.length) * 100;

  return (
    <div className="h-screen w-full bg-[#f9f9ff] flex flex-col justify-between overflow-hidden p-6 md:p-3xl select-none">

      {/* 1. Top Header Bar with Panic Button & Back */}
      <header className="flex items-center justify-between gap-4 shrink-0 max-w-6xl mx-auto w-full">
        <button
          onClick={() => navigate('/recipe')}
          className="flex items-center gap-2 px-4 py-2.5 rounded-base bg-white border border-[#E5E7EB] hover:bg-slate-50 text-slate-600 font-semibold text-sm transition shadow-soft-sm cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5 text-slate-500" />
          <span>Exit Cooking Mode</span>
        </button>

        <div className="flex items-center gap-4">
          {/* Voice Assistant Toggle */}
          <button
            onClick={() => setIsVoiceListening(!isVoiceListening)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-base font-semibold text-xs border transition-all cursor-pointer ${isVoiceListening
              ? 'bg-orange-50 border-[#F97316] text-[#9d4300]'
              : 'bg-white border-[#E5E7EB] text-slate-500 hover:bg-slate-50'
              }`}
          >
            {isVoiceListening ? <Volume2 className="w-4 h-4 text-[#F97316] animate-pulse" /> : <Mic className="w-4 h-4" />}
            <span>{isVoiceListening ? 'Voice Assistant Active' : 'Enable Voice'}</span>
          </button>

          {/* Panic Button */}
          <Button
            variant="panic"
            size="md"
            onClick={() => setIsPanicOpen(true)}
            leftIcon={<AlertIcon className="w-5 h-5" />}
          >
            PANIC MODE
          </Button>
        </div>
      </header>

      {/* 2. Main Centered No-Scroll Section */}
      <main className="flex-1 my-auto max-w-4xl w-full mx-auto flex flex-col justify-center items-center gap-8">
        {isFinished ? (
          <div className="flex flex-col items-center text-center space-y-6 max-w-xl w-full p-4">

            {/* Celebration Green Badge */}
            <div className="w-16 h-16 rounded-full bg-[#22C55E] flex items-center justify-center text-white shadow-soft-md animate-bounce">
              <Star className="w-8 h-8 fill-white text-white" />
            </div>

            <div className="space-y-1">
              <h2 className="text-3xl sm:text-4xl font-black text-slate-800 tracking-tight">You did it!</h2>
              <p className="text-body-md text-slate-500 font-semibold leading-relaxed">
                It looks delicious.
              </p>
            </div>

            {/* Snap & Share Card */}
            <Card padding="lg" hoverable className="w-full max-w-md bg-white border border-[#E5E7EB] hover:bg-slate-50 transition flex flex-col items-center justify-center p-6 gap-2">
              <div className="p-3.5 bg-[#e7eefe]/50 rounded-full text-indigo-600">
                <Camera className="w-6 h-6 text-[#9d4300]" />
              </div>
              <span className="font-extrabold text-slate-800 text-sm">Snap and Share</span>
              <span className="text-xs text-slate-400">Capture your culinary masterpiece</span>
            </Card>

            {/* Chef Stats Badges */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-md">
              {/* Badge 1: Beginner Chef */}
              <Card padding="md" className="flex flex-col items-center justify-center text-center gap-1.5 bg-[#e7eefe]/10 border border-[#E5E7EB]">
                <ChefHatIcon className="w-7 h-7" />
                <span className="text-xs font-bold text-slate-800">Beginner Chef</span>
                <span className="text-[10px] text-slate-400 font-semibold">Level 2 Reached!</span>
                <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1.5 overflow-hidden">
                  <div className="bg-[#9d4300] h-full w-[65%]" />
                </div>
              </Card>

              {/* Badge 2: Time Spent */}
              <Card padding="md" className="flex flex-col items-center justify-center text-center gap-1.5 border border-[#E5E7EB]">
                <ClockIcon className="w-6 h-6" />
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Time Spent</span>
                <span className="text-lg font-black text-slate-800">45m</span>
              </Card>

              {/* Badge 3: New Skill */}
              <Card padding="md" className="flex flex-col items-center justify-center text-center gap-1.5 border border-[#E5E7EB]">
                <FlameIcon className="w-6 h-6" />
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">New Skill</span>
                <span className="text-xs font-bold text-slate-800">Sautéing</span>
              </Card>
            </div>

            {/* Actions Panel */}
            <div className="flex flex-col gap-3 w-full max-w-md pt-2">
              <Button
                variant="primary"
                size="lg"
                onClick={() => navigate('/dashboard')}
                className="font-bold text-sm bg-[#F97316] hover:bg-[#ea580c] text-white flex items-center justify-center gap-2"
                leftIcon={<HeartIcon className="w-5 h-5" filled={false} />}
              >
                Save to Favorites
              </Button>

              <Button
                variant="secondary"
                size="lg"
                onClick={() => navigate('/dashboard')}
                className="font-bold text-sm w-full"
                leftIcon={<LayoutGrid className="w-4 h-4" />}
              >
                Back to Dashboard
              </Button>
            </div>
          </div>
        ) : (
          <div className="w-full space-y-8">

            {/* Thick 8px Primary Orange Progress Bar */}
            <div className="space-y-2 w-full">
              <div className="flex items-center justify-between text-label-sm font-bold uppercase tracking-wider text-slate-400">
                <span>Cooking Step {currentStep + 1} of {STEPS.length}</span>
                <span>{Math.round(progressPercentage)}% Completed</span>
              </div>

              <div className="w-full bg-slate-200 rounded-full h-[8px] overflow-hidden">
                <motion.div
                  className="bg-[#F97316] h-[8px] rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercentage}%` }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                />
              </div>
            </div>

            {/* Instruction Card - Centered No-Scroll Layout */}
            <Card padding="xl" className="w-full space-y-6 bg-white border border-[#E5E7EB] shadow-soft-lg flex flex-col justify-between">

              {/* Step Header Badge */}
              <div className="flex items-center justify-between">
                <span className="px-4 py-1.5 rounded-full bg-orange-50 text-[#9d4300] text-label-sm font-bold border border-orange-200/50">
                  Step {currentStep + 1}: {STEPS[currentStep].title}
                </span>

                {/* Voice Listener Button - Pulsating Circular Design */}
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsVoiceListening(!isVoiceListening)}
                  className={`w-16 h-16 rounded-full flex items-center justify-center text-white shadow-soft-md cursor-pointer transition-all duration-300 ${isVoiceListening
                    ? 'bg-[#F97316] animate-pulse ring-4 ring-[#F97316]/30'
                    : 'bg-slate-800 hover:bg-[#F97316]'
                    }`}
                  title="Toggle Voice Control"
                >
                  {isVoiceListening ? (
                    <Mic className="w-8 h-8 text-white animate-bounce" />
                  ) : (
                    <MicOff className="w-7 h-7 text-white/80" />
                  )}
                </motion.button>
              </div>

              {/* Instruction Text using cooking-step-mobile scale (32px) */}
              <div className="py-4 space-y-4">
                <h3 className="text-cooking-step-mobile text-slate-800 font-extrabold tracking-tight leading-[40px] text-center sm:text-left">
                  {STEPS[currentStep].desc}
                </h3>
              </div>

              {/* Chef Tip Box */}
              <div className="p-5 rounded-base bg-cream-50 border border-cream-200 text-body-md font-medium text-slate-600 leading-relaxed flex items-start gap-3">
                <LightbulbIcon className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{STEPS[currentStep].tip}</span>
              </div>
            </Card>

          </div>
        )}

      </main>

      {/* 3. Bottom Controls Bar */}
      {!isFinished && (
        <footer className="flex items-center justify-between gap-6 shrink-0 max-w-4xl mx-auto w-full pt-4">
          <Button
            variant="secondary"
            size="lg"
            onClick={handlePrev}
            disabled={currentStep === 0}
            className="flex-1 py-4 text-label-md font-bold uppercase tracking-wider"
            leftIcon={<ChevronLeft className="w-6 h-6" />}
          >
            Previous Step
          </Button>

          <Button
            variant={currentStep === STEPS.length - 1 ? 'primary' : 'primary'}
            size="lg"
            onClick={handleNext}
            className="flex-1 py-4 text-label-md font-bold uppercase tracking-wider bg-[#F97316] hover:bg-[#ea580c] text-white"
            rightIcon={<ChevronRight className="w-6 h-6" />}
          >
            {currentStep === STEPS.length - 1 ? 'Finish & Serve' : 'Next Step'}
          </Button>
        </footer>
      )}

      {/* Panic Panel Overlay */}
      <PanicPanel
        isOpen={isPanicOpen}
        onClose={() => setIsPanicOpen(false)}
        currentStepText={STEPS[currentStep]?.title}
      />

    </div>
  );
};

export default CookingMode;
