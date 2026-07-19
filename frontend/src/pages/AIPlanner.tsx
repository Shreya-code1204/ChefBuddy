import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  Send, 
  RotateCcw, 
  ChefHat, 
  Clock, 
  ChevronRight,
  User
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

interface Message {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  options?: string[]; // Quick-reply options
}

interface Recipe {
  id: string;
  name: string;
  desc: string;
  time: string;
  difficulty: string;
  budget: string;
  servings: string;
}

const RECIPE_DATABASE: Recipe[] = [
  { id: 'salmon', name: 'Golden Honey Garlic Salmon', desc: 'Glazed pan-seared salmon fillet prepared with fresh lemon, garlic, and pure honey.', time: '20 mins', difficulty: 'Medium', budget: 'Standard ($$)', servings: '1-2 people' },
  { id: 'pasta', name: 'Zesty Lemon Herb Pasta', desc: 'Light spaghetti tossed with cold-pressed olive oil, minced garlic, lemon zest, and parsley.', time: '15 mins', difficulty: 'Easy', budget: 'Economy ($)', servings: '1-2 people' },
  { id: 'stirfry', name: 'One-Pan Veggie Stir-Fry', desc: 'Crispy broccoli, bell peppers, and carrots sautéed in a savory soy-sesame glaze.', time: '18 mins', difficulty: 'Easy', budget: 'Economy ($)', servings: '3-4 people' },
  { id: 'steak', name: 'Pan-Seared Ribeye Steak', desc: 'Premium butter-basted ribeye steak cooked with sprigs of fresh rosemary and crushed garlic.', time: '25 mins', difficulty: 'Hard', budget: 'Premium ($$$)', servings: '1-2 people' },
  { id: 'tacos', name: 'Easy Black Bean Tacos', desc: 'Warm tortillas stuffed with seasoned black beans, fresh avocado slices, and pico de gallo.', time: '12 mins', difficulty: 'Easy', budget: 'Economy ($)', servings: '3-4 people' },
];

export const AIPlanner = () => {
  const navigate = useNavigate();
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Conversational state
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: "Hello! I am ChefBuddy, your AI Cooking Coach. Tell me what you want to cook today! You can mention ingredients, cravings, or style (e.g., 'Quick salmon dinner for 2 people').",
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Extracted parameters
  const [servings, setServings] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [budget, setBudget] = useState<string | null>(null);

  const [currentFollowup, setCurrentFollowup] = useState<'servings' | 'time' | 'budget' | null>(null);
  const [recommendedRecipes, setRecommendedRecipes] = useState<Recipe[]>([]);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Mock Natural Language Query Parser
  const parseQuery = (text: string) => {
    const lower = text.toLowerCase();
    let extractedServings = servings;
    let extractedTime = time;
    let extractedBudget = budget;

    // Parse Servings
    if (lower.includes('1 person') || lower.includes('2 people') || lower.includes('for 1') || lower.includes('for 2') || lower.includes('couple') || lower.includes('myself')) {
      extractedServings = '1-2 people';
    } else if (lower.includes('3 people') || lower.includes('4 people') || lower.includes('for 3') || lower.includes('for 4') || lower.includes('family') || lower.includes('group')) {
      extractedServings = '3-4 people';
    } else if (lower.includes('5 people') || lower.includes('more people') || lower.includes('for 5') || lower.includes('party')) {
      extractedServings = '5+ people';
    }

    // Parse Time
    if (lower.includes('15 min') || lower.includes('10 min') || lower.includes('12 min') || lower.includes('fast') || lower.includes('quick') || lower.includes('instant')) {
      extractedTime = 'Under 15 mins';
    } else if (lower.includes('20 min') || lower.includes('30 min') || lower.includes('half hour') || lower.includes('under 30')) {
      extractedTime = 'Under 30 mins';
    } else if (lower.includes('long') || lower.includes('slow') || lower.includes('no limit') || lower.includes('time available')) {
      extractedTime = 'No limit';
    }

    // Parse Budget
    if (lower.includes('cheap') || lower.includes('budget') || lower.includes('economy') || lower.includes('save money') || lower.includes('low cost')) {
      extractedBudget = 'Economy ($)';
    } else if (lower.includes('standard') || lower.includes('normal') || lower.includes('average') || lower.includes('moderate')) {
      extractedBudget = 'Standard ($$)';
    } else if (lower.includes('premium') || lower.includes('fancy') || lower.includes('steak') || lower.includes('special occasion') || lower.includes('expensive')) {
      extractedBudget = 'Premium ($$$)';
    }

    return {
      servings: extractedServings,
      time: extractedTime,
      budget: extractedBudget
    };
  };

  const handleSendMessage = (text: string) => {
    if (!text.trim()) return;

    // Add user message
    const userMessageId = `user-${Date.now()}`;
    setMessages((prev) => [...prev, { id: userMessageId, sender: 'user', text }]);
    setInputValue('');
    setIsLoading(true);

    setTimeout(() => {
      // If we are answering a followup question
      if (currentFollowup) {
        processFollowupAnswer(text);
        return;
      }

      // Initial natural language query parse
      const parsed = parseQuery(text);
      
      setServings(parsed.servings);
      setTime(parsed.time);
      setBudget(parsed.budget);

      evaluateNextStep(parsed.servings, parsed.time, parsed.budget);
    }, 1000);
  };

  const processFollowupAnswer = (answer: string) => {
    const lower = answer.toLowerCase();
    let nextServings = servings;
    let nextTime = time;
    let nextBudget = budget;

    if (currentFollowup === 'servings') {
      if (lower.includes('1') || lower.includes('2') || lower.includes('small')) nextServings = '1-2 people';
      else if (lower.includes('3') || lower.includes('4') || lower.includes('medium')) nextServings = '3-4 people';
      else nextServings = '5+ people';
      setServings(nextServings);
    } else if (currentFollowup === 'time') {
      if (lower.includes('15') || lower.includes('quick')) nextTime = 'Under 15 mins';
      else if (lower.includes('30') || lower.includes('half')) nextTime = 'Under 30 mins';
      else nextTime = 'No limit';
      setTime(nextTime);
    } else if (currentFollowup === 'budget') {
      if (lower.includes('economy') || lower.includes('cheap') || lower.includes('$')) nextBudget = 'Economy ($)';
      else if (lower.includes('premium') || lower.includes('fancy') || lower.includes('expensive')) nextBudget = 'Premium ($$$)';
      else nextBudget = 'Standard ($$)';
      setBudget(nextBudget);
    }

    evaluateNextStep(nextServings, nextTime, nextBudget);
  };

  const evaluateNextStep = (currentServings: string | null, currentTime: string | null, currentBudget: string | null) => {
    const aiMessageId = `ai-${Date.now()}`;

    // 1. Check Servings
    if (!currentServings) {
      setCurrentFollowup('servings');
      setIsLoading(false);
      setMessages((prev) => [
        ...prev,
        {
          id: aiMessageId,
          sender: 'ai',
          text: "Understood! To tailor the ingredient amounts, how many people are you planning to cook for?",
          options: ["1-2 people", "3-4 people", "5+ people"]
        }
      ]);
      return;
    }

    // 2. Check Time Available
    if (!currentTime) {
      setCurrentFollowup('time');
      setIsLoading(false);
      setMessages((prev) => [
        ...prev,
        {
          id: aiMessageId,
          sender: 'ai',
          text: "Got it. How much time do you have available to cook today?",
          options: ["Under 15 mins", "Under 30 mins", "No limit"]
        }
      ]);
      return;
    }

    // 3. Check Budget
    if (!currentBudget) {
      setCurrentFollowup('budget');
      setIsLoading(false);
      setMessages((prev) => [
        ...prev,
        {
          id: aiMessageId,
          sender: 'ai',
          text: "Almost there! What is your budget preference for ingredients for this dish?",
          options: ["Economy ($)", "Standard ($$)", "Premium ($$$)"]
        }
      ]);
      return;
    }

    // 4. Generate Recipes if all parameters are gathered
    setCurrentFollowup(null);
    generateRecipeRecommendations(currentServings, currentTime, currentBudget);
  };

  const generateRecipeRecommendations = (finalServings: string, finalTime: string, finalBudget: string) => {
    // Filter database loosely based on gathered constraints
    // Fallback to Honey Salmon if nothing matches
    let matched = RECIPE_DATABASE.filter((r) => {
      const matchServings = r.servings === finalServings;
      const matchBudget = r.budget === finalBudget;
      return matchServings || matchBudget;
    });

    if (matched.length === 0) {
      matched = [RECIPE_DATABASE[0], RECIPE_DATABASE[1]];
    }

    setTimeout(() => {
      setIsLoading(false);
      setRecommendedRecipes(matched);
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-results-${Date.now()}`,
          sender: 'ai',
          text: `Perfect! Based on your preferences (Servings: ${finalServings}, Time: ${finalTime}, Budget: ${finalBudget}), I have found some excellent recipe options for you. Check them out below!`
        }
      ]);
    }, 1000);
  };

  const handleReset = () => {
    setMessages([
      {
        id: 'welcome',
        sender: 'ai',
        text: "Hello! I am ChefBuddy, your AI Cooking Coach. Tell me what you want to cook today! You can mention ingredients, cravings, or style (e.g., 'Quick salmon dinner for 2 people').",
      }
    ]);
    setInputValue('');
    setServings(null);
    setTime(null);
    setBudget(null);
    setCurrentFollowup(null);
    setRecommendedRecipes([]);
  };

  return (
    <div className="space-y-8 flex flex-col h-[calc(100vh-140px)]">
      
      {/* Page Header */}
      <div className="flex justify-between items-center shrink-0">
        <div className="space-y-1">
          <h2 className="text-3xl font-extrabold text-slate-800 flex items-center gap-2">
            <Sparkles className="w-8 h-8 text-primary animate-pulse" /> AI Recipe Discovery
          </h2>
          <p className="text-slate-500 font-medium">Conversational coach guiding you toward the perfect recipe step-by-step.</p>
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleReset} 
          leftIcon={<RotateCcw className="w-4 h-4" />}
        >
          Reset Chat
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1 min-h-0">
        
        {/* Chat Interface Container */}
        <div className="lg:col-span-2 flex flex-col h-full bg-white border border-cream-200/80 rounded-3xl overflow-hidden shadow-soft-sm">
          
          {/* Messages view */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth bg-cream-50/20">
            <AnimatePresence initial={false}>
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex gap-3 max-w-[80%] ${message.sender === 'user' ? 'flex-row-reverse' : ''}`}>
                    {/* Icon */}
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-soft-sm
                      ${message.sender === 'user' ? 'bg-primary text-white' : 'bg-cream-200 text-slate-600'}`}
                    >
                      {message.sender === 'user' ? <User className="w-4 h-4" /> : <ChefHat className="w-4 h-4" />}
                    </div>

                    {/* Speech bubble */}
                    <div className="space-y-3">
                      <div className={`p-4 rounded-2xl text-sm leading-relaxed font-medium shadow-soft-sm
                        ${
                          message.sender === 'user'
                            ? 'bg-primary text-white rounded-tr-none'
                            : 'bg-white text-slate-700 border border-cream-200/60 rounded-tl-none'
                        }`}
                      >
                        {message.text}
                      </div>

                      {/* Quick Replies pills */}
                      {message.options && currentFollowup && messages[messages.length - 1].id === message.id && (
                        <div className="flex flex-wrap gap-2 pt-1.5 pl-1">
                          {message.options.map((opt) => (
                            <button
                              key={opt}
                              onClick={() => handleSendMessage(opt)}
                              className="px-3.5 py-1.5 rounded-full border border-primary text-xs font-semibold text-primary bg-white hover:bg-primary-50 transition-colors shadow-soft-sm active:scale-95"
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}

              {isLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-start"
                >
                  <div className="flex gap-3 items-center text-slate-400 pl-11">
                    <div className="flex gap-1">
                      <span className="w-2.5 h-2.5 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-2.5 h-2.5 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-2.5 h-2.5 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                    <span className="text-xs font-semibold">ChefBuddy is thinking...</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={chatEndRef} />
          </div>

          {/* Chat input form */}
          <div className="p-4 border-t border-cream-200/60 bg-white">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(inputValue);
              }}
              className="flex gap-3"
            >
              <input
                type="text"
                placeholder={
                  currentFollowup 
                    ? `Answering followup about ${currentFollowup}...` 
                    : "Type a recipe request (e.g. 'Gluten-free stir-fry under 30 mins')..."
                }
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={isLoading}
                className="flex-1 px-4 py-3 border border-cream-300 rounded-2xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm"
              />
              <Button
                type="submit"
                disabled={isLoading || !inputValue.trim()}
                variant="primary"
                className="px-4 py-3 rounded-2xl"
              >
                <Send className="w-4 h-4" />
              </Button>
            </form>
          </div>

        </div>

        {/* Discovery Parameter States & Results previews */}
        <div className="lg:col-span-1 flex flex-col gap-6 h-full min-h-0 overflow-y-auto">
          
          {/* Parameters tracker card */}
          <Card className="shrink-0 p-5 space-y-4">
            <h3 className="text-sm font-extrabold text-slate-500 uppercase tracking-widest">Extracted Criteria</h3>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400 font-semibold">Servings:</span>
                <span className={`font-bold px-2 py-0.5 rounded-full text-xs
                  ${servings ? 'bg-primary-50 text-primary-700' : 'bg-slate-100 text-slate-400'}`}
                >
                  {servings || 'Checking...'}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400 font-semibold">Max Cook Time:</span>
                <span className={`font-bold px-2 py-0.5 rounded-full text-xs
                  ${time ? 'bg-primary-50 text-primary-700' : 'bg-slate-100 text-slate-400'}`}
                >
                  {time || 'Checking...'}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400 font-semibold">Budget:</span>
                <span className={`font-bold px-2 py-0.5 rounded-full text-xs
                  ${budget ? 'bg-primary-50 text-primary-700' : 'bg-slate-100 text-slate-400'}`}
                >
                  {budget || 'Checking...'}
                </span>
              </div>
            </div>
          </Card>

          {/* Results list */}
          <div className="flex-1 min-h-0 flex flex-col">
            <Card className="h-full flex flex-col justify-between p-6 overflow-hidden">
              <div className="flex flex-col h-full min-h-0">
                <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2 mb-3 shrink-0">
                  <ChefHat className="w-5 h-5 text-primary" /> Discovery Matches
                </h3>
                
                <div className="flex-1 overflow-y-auto space-y-3 pr-1 min-h-0">
                  {recommendedRecipes.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center text-slate-400 gap-2.5 py-8">
                      <Sparkles className="w-10 h-10 text-primary/30 animate-pulse" />
                      <p className="text-xs font-semibold leading-relaxed max-w-[200px]">
                        Recipes will load once constraints are fully gathered.
                      </p>
                    </div>
                  ) : (
                    recommendedRecipes.map((recipe) => (
                      <div
                        key={recipe.id}
                        onClick={() => navigate('/recipe')}
                        className="p-4 bg-cream-50/50 hover:bg-cream-200/50 border border-cream-200/80 rounded-2xl transition-all cursor-pointer shadow-soft-sm space-y-2 group"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-extrabold text-sm text-slate-800 truncate group-hover:text-primary transition-colors">
                            {recipe.name}
                          </h4>
                          <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                        </div>
                        <p className="text-[11px] text-slate-500 leading-normal line-clamp-2">{recipe.desc}</p>
                        <div className="flex items-center gap-3 pt-1 border-t border-cream-100 text-[10px] font-bold text-slate-400">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-primary" /> {recipe.time}
                          </span>
                          <span>{recipe.difficulty}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
              {recommendedRecipes.length > 0 && (
                <div className="text-[10px] text-slate-400 text-center pt-3 border-t border-cream-100 shrink-0">
                  Click any dish to go to Recipe Overview.
                </div>
              )}
            </Card>
          </div>

        </div>

      </div>

    </div>
  );
};
