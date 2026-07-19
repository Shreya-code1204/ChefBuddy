
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { Landing } from './pages/Landing';
import { Dashboard } from './pages/Dashboard';
import { AIPlanner } from './pages/AIPlanner';
import { RecipeOverview } from './pages/RecipeOverview';
import { CookingMode } from './pages/CookingMode';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing Page (Public / Exit point) */}
        <Route path="/" element={<Landing />} />

        {/* Authenticated Layout Shell */}
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/planner" element={<AIPlanner />} />
          <Route path="/recipe" element={<RecipeOverview />} />
          <Route path="/cooking" element={<CookingMode />} />
        </Route>

        {/* Redirect unknown routes to Landing page */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
