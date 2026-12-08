import { Show, UserButton as ClerkUserButton, useAuth } from '@clerk/react'
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '../components/common/Button';
import { ChefHatIcon, StarPlannerIcon } from '../components/icons/ChefIcons';

// Clerk v6 replaces SignedIn/SignedOut with <Show>. We define local wrappers to maintain requested JSX structure.
const SignedIn = ({ children }: { children: React.ReactNode }) => (
  <Show when="signed-in">{children}</Show>
);

const SignedOut = ({ children }: { children: React.ReactNode }) => (
  <Show when="signed-out">{children}</Show>
);

// Clerk v6 deprecates afterSignOutUrl on UserButton. We filter it out to prevent TS errors.
const UserButton = (props: { afterSignOutUrl?: string;[key: string]: any }) => {
  const { afterSignOutUrl, ...rest } = props;
  return <ClerkUserButton {...rest} />;
};

export const Landing = () => {
  const navigate = useNavigate();
  const { isSignedIn } = useAuth();

  return (
    <div className="min-h-screen bg-[#f9f9ff] flex flex-col justify-between overflow-x-hidden font-sans">

      {/* 1. Header Navigation Bar */}
      <header className="w-full bg-white border-b border-slate-100 py-4 px-6 md:px-12 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ChefHatIcon className="w-7 h-7" />
            <span className="font-extrabold text-lg tracking-tight text-slate-800">ChefBuddy</span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
            <button onClick={() => navigate('/dashboard')} className="hover:text-[#F97316] transition">Dashboard</button>
            <button className="hover:text-[#F97316] transition">Community</button>
            <button className="hover:text-[#F97316] transition">Saved</button>
          </nav>

          <div className="flex items-center gap-4">
            <SignedOut>
              <button
                onClick={() => navigate('/sign-in')}
                className="text-sm font-bold text-slate-600 hover:text-slate-800 transition"
              >Log In</button>
              <button
                onClick={() => navigate('/sign-up')}
                className="text-sm font-bold text-slate-600 hover:text-slate-800 transition"
              >
                Sign Up
              </button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('/sign-up')}
                className="font-bold text-xs"
              >
                Get Started
              </Button>
            </SignedOut>
            <SignedIn>
              <UserButton afterSignOutUrl="/" />
            </SignedIn>
          </div>
        </div>
      </header>

      {/* 2. Hero Section */}
      <main className="max-w-6xl mx-auto w-full px-6 md:px-12 py-12 md:py-20 my-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

        {/* Left Side: Copywriting Content */}
        <div className="lg:col-span-6 flex flex-col items-start text-left space-y-6 md:space-y-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-orange-50/80 border border-orange-200/50 rounded-full text-[#9d4300] text-xs font-bold shadow-soft-sm">
            <StarPlannerIcon className="w-4 h-4" /> Meet your new AI cooking coach
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-800 tracking-tight leading-none">
            Cook with <span className="text-[#F97316]">Confidence.</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-500 font-medium leading-relaxed max-w-lg">
            Turn kitchen panic into culinary success. ChefBuddy guides beginners step-by-step with real-time AI assistance, personalized planning, and stress-free recipes.
          </p>

          <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto">
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate(isSignedIn ? '/dashboard' : '/sign-up')}
              className="font-bold text-sm bg-[#F97316] hover:bg-[#ea580c] text-white"
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Start Cooking Free
            </Button>

            <Button
              variant="secondary"
              size="lg"
              className="font-bold text-sm"
            >
              See how it works
            </Button>
          </div>
        </div>

        {/* Right Side: Visual Image */}
        <div className="lg:col-span-6 flex justify-center w-full">
          <div className="relative w-full max-w-[500px] lg:max-w-none">
            <img
              src="/landing_hero.png"
              alt="Kitchen with ChefBuddy app on tablet"
              className="w-full h-auto object-cover rounded-[32px] shadow-soft-lg border border-[#E5E7EB]"
            />
          </div>
        </div>
      </main>

      {/* 3. Footer Bar */}
      <footer className="w-full bg-[#FAF5EC] border-t border-[#EAE5DC]/30 py-8 px-6 md:px-12 text-sm text-slate-500">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <ChefHatIcon className="w-6 h-6" />
            <span className="font-extrabold text-base tracking-tight text-slate-800">ChefBuddy</span>
          </div>

          <div className="flex items-center gap-8 text-xs font-semibold text-slate-500">
            <button className="hover:text-slate-800 transition">Brand Info</button>
            <button className="hover:text-slate-800 transition">Useful Links</button>
            <button className="hover:text-slate-800 transition">Social</button>
          </div>

          <span className="text-xs text-slate-400">
            &copy; 2024 ChefBuddy. Cook with Confidence.
          </span>
        </div>
      </footer>

    </div>
  );
};