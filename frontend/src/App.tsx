import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@clerk/react';
import { Loader2 } from 'lucide-react';
import { Layout } from './components/layout/Layout';
import { Landing } from './pages/Landing';
import { Dashboard } from './pages/Dashboard';
import { AIPlanner } from './pages/AIPlanner';
import { RecipeOverview } from './pages/RecipeOverview';
import { CookingMode } from './pages/CookingMode';
import { CustomSignUp } from './pages/CustomSignUp';
import { CustomSignIn } from './pages/CustomSignIn';
import { SavedRecipes } from './pages/SavedRecipes';

function RequireAuth() {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFF8F0]">
        <Loader2 className="w-8 h-8 animate-spin text-[#F97316]" strokeWidth={1.75} />
      </div>
    );
  }

  if (!isSignedIn) {
    return <Navigate to="/sign-in" replace />;
  }

  return <Outlet />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing Page (Public / Exit point) */}
        <Route path="/" element={<Landing />} />

        {/* Authenticated Layout Shell */}
        <Route element={<RequireAuth />}>
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/planner" element={<AIPlanner />} />
            <Route path="/recipe" element={<RecipeOverview />} />
            <Route path="/cooking" element={<CookingMode />} />
            <Route path="/saved" element={<SavedRecipes />} />
          </Route>
        </Route>

        {/* Auth Pages */}
        <Route path="/sign-in" element={<CustomSignIn />} />
        <Route path="/sign-up" element={<CustomSignUp />} />

        {/* Redirect unknown routes to Landing page */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
