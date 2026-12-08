import { useState } from 'react';
import { Link, useLocation, Outlet, useNavigate } from 'react-router-dom';
import { useClerk } from '@clerk/react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LogOut,
  X,
  Check,
} from 'lucide-react';
import {
  ChefHatIcon,
  FlameIcon,
  StarPlannerIcon,
  CompassIcon,
  HeartIcon,
  BookIcon,
  GearIcon,
  AlertIcon,
  SearchIcon,
} from '../icons/ChefIcons';
import { Button } from '../ui/Button';
import { PanicPanel } from '../ui/PanicPanel';

// Cooking Dictionary data helper
const DICTIONARY_TERMS = [
  { term: 'Al Dente', definition: 'Pasta cooked so it is still firm when bitten.' },
  { term: 'Baste', definition: 'Pour fat or juices over meat during cooking to keep it moist.' },
  { term: 'Blanch', definition: 'Briefly boiling vegetables then plunging them into ice water to stop cooking.' },
  { term: 'Deglaze', definition: 'Pour liquid into a hot pan to loosen caramelized food bits from the bottom.' },
  { term: 'Fold', definition: 'Gently combine a light mixture with a heavier mixture without losing air.' },
  { term: 'Julienne', definition: 'Cut vegetables into long, thin matchstick-like strips.' },
  { term: 'Mise en Place', definition: 'Gathering and preparing all ingredients before starting to cook.' },
  { term: 'Sauté', definition: 'Cook food quickly in a minimal amount of hot oil or fat over high heat.' },
  { term: 'Simmer', definition: 'Cook food in liquid just below the boiling point, with gentle bubbles.' },
];

export const Layout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut } = useClerk();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  // State for quick access drawers/modals
  const [isPanicOpen, setIsPanicOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isDictOpen, setIsDictOpen] = useState(false);

  // Dictionary search query
  const [dictSearch, setDictSearch] = useState('');

  // Settings states
  const [diet, setDiet] = useState<string[]>(['None']);
  const [appliances, setAppliances] = useState<string[]>(['Stove', 'Oven']);

  const mainNavItems = [
    { path: '/dashboard', label: 'Dashboard', icon: <FlameIcon className="w-5 h-5" /> },
    { path: '/planner', label: 'AI Planner', icon: <StarPlannerIcon className="w-5 h-5" /> },
    { path: '/recipe', label: 'Recipe Overview', icon: <CompassIcon className="w-5 h-5" /> },
  ];

  const filteredTerms = DICTIONARY_TERMS.filter(
    (t) => t.term.toLowerCase().includes(dictSearch.toLowerCase()) ||
      t.definition.toLowerCase().includes(dictSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-cream-100 flex flex-col md:flex-row relative">

      {/* 1. Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 bg-white border-r border-cream-200/80 flex-col justify-between p-6 flex-shrink-0 shadow-soft-sm">
        <div className="space-y-8">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center gap-2.5 px-2">
            <ChefHatIcon className="w-8 h-8 shrink-0" />
            <span className="font-extrabold text-xl tracking-tight text-slate-800">ChefBuddy</span>
          </Link>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            <span className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Main Menu</span>
            {mainNavItems.map((item) => {
              const isActive = location.pathname === item.path || (item.path === '/recipe' && location.pathname.startsWith('/recipe'));
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-medium transition-all duration-200
                    ${isActive
                      ? 'bg-primary-50 text-primary shadow-soft-sm'
                      : 'text-slate-600 hover:bg-cream-200/50 hover:text-slate-900'
                    }`}
                >
                  {item.icon}
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Persistent Quick Access Options */}
          <div className="space-y-1.5 pt-4 border-t border-cream-200/40">
            <span className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Quick Access</span>
            <button
              onClick={() => navigate('/saved')}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-medium text-slate-600 hover:bg-cream-200/50 hover:text-slate-900 transition-all text-left cursor-pointer"
            >
              <HeartIcon className="w-5 h-5 shrink-0" />
              Saved Recipes
            </button>
            <button
              onClick={() => setIsDictOpen(true)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-medium text-slate-600 hover:bg-cream-200/50 hover:text-slate-900 transition-all text-left cursor-pointer"
            >
              <BookIcon className="w-5 h-5 shrink-0" />
              Cooking Dictionary
            </button>
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-medium text-slate-600 hover:bg-cream-200/50 hover:text-slate-900 transition-all text-left cursor-pointer"
            >
              <GearIcon className="w-5 h-5 shrink-0" />
              Kitchen Settings
            </button>
          </div>
        </div>

        {/* Footer Actions / Panic Mode / Logout */}
        <div className="space-y-4 pt-4 border-t border-cream-200/40">
          {/* Emergency Panic Mode Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setIsPanicOpen(true)}
            className="w-full flex items-center justify-center gap-2.5 py-3 rounded-2xl bg-error text-white font-bold text-sm shadow-soft-sm shadow-error-500/10 cursor-pointer animate-pulse"
          >
            <AlertIcon className="w-5 h-5" />
            PANIC MODE
          </motion.button>

          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-medium text-slate-400 hover:text-slate-800 transition-colors cursor-pointer text-left"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* 2. Mobile Header & Navigation */}
      <header className="md:hidden bg-white border-b border-cream-200/80 p-4 flex items-center justify-between shadow-soft-sm">
        <Link to="/dashboard" className="flex items-center gap-2">
          <ChefHatIcon className="w-7 h-7" />
          <span className="font-extrabold text-lg tracking-tight text-slate-800">ChefBuddy</span>
        </Link>

        {/* Panic button on mobile header */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsPanicOpen(true)}
            className="p-2 bg-error text-white rounded-xl shadow-soft-sm animate-pulse"
          >
            <AlertIcon className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="text-slate-400 hover:text-slate-700 p-2 cursor-pointer"
            aria-label="Sign Out"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Mobile Sticky Footer Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-cream-200/80 px-6 py-2 flex justify-between items-center z-40 shadow-soft-lg">
        {mainNavItems.map((item) => {
          const isActive = location.pathname === item.path || (item.path === '/recipe' && location.pathname.startsWith('/recipe'));
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center p-2 rounded-xl text-xs font-semibold gap-1
                ${isActive ? 'text-primary' : 'text-slate-400'}`}
            >
              {item.icon}
              {item.label}
            </Link>
          );
        })}
        <button
          onClick={() => navigate('/saved')}
          className="flex flex-col items-center p-2 text-slate-400 rounded-xl text-xs font-semibold gap-1"
        >
          <HeartIcon className="w-5 h-5" filled={false} />
          Saved
        </button>
        <button
          onClick={() => setIsDictOpen(true)}
          className="flex flex-col items-center p-2 text-slate-400 rounded-xl text-xs font-semibold gap-1"
        >
          <BookIcon className="w-5 h-5" />
          Dict
        </button>
        <button
          onClick={() => setIsSettingsOpen(true)}
          className="flex flex-col items-center p-2 text-slate-400 rounded-xl text-xs font-semibold gap-1"
        >
          <GearIcon className="w-5 h-5" />
          Config
        </button>
      </nav>

      {/* 3. Main Content Container */}
      <main className="flex-1 p-6 md:p-10 pb-24 md:pb-10 max-w-5xl mx-auto w-full overflow-y-auto">
        <Outlet />
      </main>

      {/* 4. Slide-Over/Modal Drawer Interfaces (AnimatePresence) */}
      <AnimatePresence>
        <PanicPanel
          isOpen={isPanicOpen}
          onClose={() => setIsPanicOpen(false)}
        />
        {/* PANEL: Cooking Dictionary */}
        {isDictOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex justify-end"
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="bg-white w-full max-w-md h-full shadow-soft-lg flex flex-col p-6 space-y-6 overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <BookIcon className="w-6 h-6" />
                  <h3 className="text-xl font-bold text-slate-800">Cooking Dictionary</h3>
                </div>
                <button onClick={() => setIsDictOpen(false)} className="p-1.5 hover:bg-cream-200 rounded-xl transition">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              {/* Search input */}
              <div className="relative flex items-center">
                <SearchIcon className="w-[18px] h-[18px] absolute left-3.5 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search cooking terms..."
                  value={dictSearch}
                  onChange={(e) => setDictSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-[#FFFDF9] border border-[#E5DDD0] rounded-base text-sm font-medium text-slate-800 placeholder-slate-400 shadow-soft-sm focus:outline-none focus:ring-2 focus:ring-[#F97316]/15 focus:border-[#9d4300] transition-all duration-200"
                />
              </div>

              {/* Word List */}
              <div className="flex-1 space-y-4 pr-1">
                {filteredTerms.length === 0 ? (
                  <p className="text-sm text-slate-400 text-center py-8">No matching cooking terms found.</p>
                ) : (
                  filteredTerms.map((t, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-cream-50 border border-cream-200/60 space-y-1">
                      <h4 className="font-extrabold text-slate-800">{t.term}</h4>
                      <p className="text-sm text-slate-500">{t.definition}</p>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}



        {/* PANEL: Kitchen Settings */}
        {isSettingsOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-white rounded-3xl p-6 max-w-md w-full shadow-soft-lg space-y-6"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <GearIcon className="w-6 h-6" />
                  <h3 className="text-xl font-bold text-slate-800">Kitchen Settings</h3>
                </div>
                <button onClick={() => setIsSettingsOpen(false)} className="p-1.5 hover:bg-cream-200 rounded-xl transition">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              {/* Diet selection */}
              <div className="space-y-3">
                <h4 className="font-extrabold text-sm text-slate-700">Dietary Profile</h4>
                <div className="flex flex-wrap gap-2">
                  {['None', 'Vegan', 'Keto', 'Gluten-Free'].map((d) => {
                    const isSelected = diet.includes(d);
                    return (
                      <button
                        key={d}
                        onClick={() => {
                          if (d === 'None') setDiet(['None']);
                          else {
                            const withoutNone = diet.filter((x) => x !== 'None');
                            if (isSelected) setDiet(withoutNone.filter((x) => x !== d).length ? withoutNone.filter((x) => x !== d) : ['None']);
                            else setDiet([...withoutNone, d]);
                          }
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all
                          ${isSelected
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                            : 'border-cream-300 bg-white text-slate-600 hover:bg-cream-50'}`}
                      >
                        {d}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Appliances list */}
              <div className="space-y-3">
                <h4 className="font-extrabold text-sm text-slate-700">My Appliances</h4>
                <div className="grid grid-cols-2 gap-2">
                  {['Stove', 'Oven', 'Air Fryer', 'Instant Pot', 'Blender'].map((app) => {
                    const isSelected = appliances.includes(app);
                    return (
                      <button
                        key={app}
                        onClick={() => {
                          if (isSelected) setAppliances(appliances.filter((x) => x !== app));
                          else setAppliances([...appliances, app]);
                        }}
                        className={`flex items-center justify-between px-3.5 py-3 rounded-2xl border text-left text-xs font-semibold transition-all
                          ${isSelected
                            ? 'border-emerald-500 bg-emerald-50/50 text-emerald-700'
                            : 'border-cream-300 bg-white text-slate-600 hover:bg-cream-50'}`}
                      >
                        <span>{app}</span>
                        {isSelected && <Check className="w-4 h-4 text-emerald-600" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2">
                <Button variant="success" className="w-full" onClick={() => setIsSettingsOpen(false)}>
                  Save Settings
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}

      </AnimatePresence>

    </div>
  );
};
