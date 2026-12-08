import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShieldCheck, Droplet, Wind, ShieldAlert } from 'lucide-react';
import { Button } from './Button';
import { AlertIcon, FlameIcon, StarPlannerIcon } from '../icons/ChefIcons';

interface PanicPanelProps {
  isOpen: boolean;
  onClose: () => void;
  currentStepText?: string;
  className?: string;
}

export const PanicPanel = ({ isOpen, onClose, currentStepText = 'General Cooking', className = '' }: PanicPanelProps) => {
  const [problemText, setProblemText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [advice, setAdvice] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeEmergencyType, setActiveEmergencyType] = useState<string | null>(null);

  const getApiUrl = (path: string) => {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return `http://localhost:5000${path}`;
    }
    return path;
  };

  const handlePanicSubmit = async (problem: string, emergencyType?: string) => {
    if (!problem.trim()) return;

    setIsLoading(true);
    setErrorMsg(null);
    setAdvice([]);
    setActiveEmergencyType(emergencyType || 'custom');

    try {
      const response = await fetch(getApiUrl('/api/panic'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          problem,
          currentStep: currentStepText,
          emergencyType: emergencyType || 'custom_user_input',
        }),
      });

      if (!response.ok) {
        throw new Error('Could not connect to ChefBuddy rescue system.');
      }

      const data = await response.json();
      if (data && Array.isArray(data.instructions)) {
        setAdvice(data.instructions);
      } else {
        throw new Error('Invalid advice format received.');
      }
    } catch (err: any) {
      console.error('[PanicPanel] Error fetching panic advice:', err);
      setErrorMsg(err.message || 'Something went wrong. Please check your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    setProblemText('');
    setAdvice([]);
    setErrorMsg(null);
    setActiveEmergencyType(null);
  };

  const handleClose = () => {
    handleClear();
    onClose();
  };

  const presets = [
    { type: 'grease_fire', label: 'Grease Fire!', icon: <FlameIcon className="w-5 h-5" />, color: 'bg-red-50 hover:bg-red-500 hover:text-white text-red-600 border-red-200' },
    { type: 'boil_over', label: 'Boiling Over', icon: <Droplet className="w-5 h-5" />, color: 'bg-blue-50 hover:bg-blue-500 hover:text-white text-blue-600 border-blue-200' },
    { type: 'smoke_burning', label: 'Smoke / Burning', icon: <Wind className="w-5 h-5" />, color: 'bg-orange-50 hover:bg-orange-500 hover:text-white text-orange-600 border-orange-200' },
    { type: 'injury', label: 'Cut / Burn Injury', icon: <ShieldAlert className="w-5 h-5" />, color: 'bg-rose-50 hover:bg-rose-500 hover:text-white text-rose-600 border-rose-200' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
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
            className={`bg-white border-4 border-error rounded-3xl p-6 md:p-8 max-w-xl w-full shadow-soft-lg flex flex-col max-h-[90vh] overflow-y-auto ${className}`}
          >
            {/* Header */}
            <div className="flex items-start justify-between shrink-0 mb-6 pb-4 border-b border-cream-100">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-error-50 rounded-2xl animate-bounce">
                  <AlertIcon className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-error">EMERGENCY ASSISTANCE</h3>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-0.5">Active Step: {currentStepText}</p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="p-1.5 hover:bg-cream-200 rounded-xl transition cursor-pointer"
              >
                <X className="w-6 h-6 text-slate-400" />
              </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 space-y-6">
              {advice.length === 0 && !isLoading && !errorMsg ? (
                <>
                  {/* Step 1: Input Emergency */}
                  <div className="space-y-4">
                    <p className="text-slate-600 font-semibold leading-relaxed">
                      What went wrong? Describe your issue below for instant, safety-first AI recovery advice:
                    </p>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handlePanicSubmit(problemText);
                      }}
                      className="space-y-3"
                    >
                      <textarea
                        value={problemText}
                        onChange={(e) => setProblemText(e.target.value)}
                        placeholder="e.g., The honey garlic glaze is burning, Skillet is smoking, Salmon skin is sticking to pan..."
                        className="w-full h-24 p-4 bg-[#FFFDF9] border border-[#E5DDD0] rounded-base text-slate-800 placeholder-slate-400 shadow-soft-sm focus:outline-none focus:ring-2 focus:ring-error/15 focus:border-error text-sm font-medium resize-none transition-all duration-200"
                      />
                      <Button
                        type="submit"
                        variant="error"
                        disabled={!problemText.trim()}
                        className="w-full py-4 text-sm font-extrabold tracking-wider"
                        leftIcon={<StarPlannerIcon className="w-4 h-4" />}
                      >
                        Ask Cooking Coach
                      </Button>
                    </form>
                  </div>

                  {/* Preset Emergency Options */}
                  <div className="space-y-3 pt-2">
                    <span className="text-[10px] font-extrabold tracking-widest text-slate-400 uppercase block">Quick Action Emergency Buttons</span>
                    <div className="grid grid-cols-2 gap-3">
                      {presets.map((preset) => (
                        <button
                          key={preset.type}
                          onClick={() => handlePanicSubmit(preset.label, preset.type)}
                          className={`flex items-center gap-3 p-4 border rounded-2xl text-left transition shadow-soft-sm font-extrabold text-sm ${preset.color}`}
                        >
                          {preset.icon}
                          <span>{preset.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : isLoading ? (
                /* Loading State */
                <div className="py-12 flex flex-col items-center justify-center text-center gap-4">
                  <div className="relative w-16 h-16 flex items-center justify-center">
                    <span className="absolute w-full h-full rounded-full border-4 border-error/20 border-t-error animate-spin" />
                    <AlertIcon className="w-7 h-7 animate-pulse" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-extrabold text-slate-800">Analyzing Emergency...</h4>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Retrieving safety recovery guidelines</p>
                  </div>
                </div>
              ) : errorMsg ? (
                /* Error State */
                <div className="p-6 bg-red-50 border border-red-200 rounded-2xl space-y-4">
                  <h4 className="font-extrabold text-red-800">Rescue System Failure</h4>
                  <p className="text-sm text-slate-600 font-medium">{errorMsg}</p>
                  <Button variant="secondary" className="w-full" onClick={handleClear}>
                    Try Again
                  </Button>
                </div>
              ) : (
                /* Step 2: Show Instructions */
                <div className="space-y-5">
                  <div className="p-4 bg-error-50 border border-error-100 rounded-2xl flex items-center gap-3">
                    <ShieldAlert className="w-6 h-6 text-error shrink-0" />
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-extrabold uppercase text-error-700 tracking-wider">AI Recovery Plan</span>
                      <h4 className="font-extrabold text-sm text-slate-800 capitalize leading-tight">
                        Instructions for: {activeEmergencyType === 'custom' ? problemText : activeEmergencyType?.replace('_', ' ')}
                      </h4>
                    </div>
                  </div>

                  {/* List of recovery steps */}
                  <div className="space-y-3 max-h-[35vh] overflow-y-auto pr-1">
                    {advice.map((step, idx) => (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        key={idx}
                        className={`flex gap-3.5 p-4 bg-cream-50 border border-cream-200 rounded-2xl shadow-soft-sm
                          ${step.startsWith('🚨') ? 'border-error bg-error-50/20' : ''}`}
                      >
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0 select-none
                          ${step.startsWith('🚨') ? 'bg-error text-white' : 'bg-primary-100 text-primary-800'}`}
                        >
                          {idx + 1}
                        </div>
                        <span className="text-sm font-semibold text-slate-700 leading-relaxed">
                          {step.replace(/^🚨\s*/, '')}
                        </span>
                      </motion.div>
                    ))}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-2">
                    <Button
                      variant="secondary"
                      className="flex-1 py-3 text-xs font-bold uppercase tracking-wider"
                      onClick={handleClear}
                    >
                      New Emergency
                    </Button>
                    <Button
                      variant="success"
                      className="flex-1 py-3 text-xs font-bold uppercase tracking-wider"
                      leftIcon={<ShieldCheck className="w-4 h-4" />}
                      onClick={handleClose}
                    >
                      Under Control
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
