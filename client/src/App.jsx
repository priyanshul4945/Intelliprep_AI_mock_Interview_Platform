import { Link, Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './layouts/AppLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import LandingPage from './pages/LandingPage.jsx';
import AuthPage from './pages/AuthPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import InterviewSetupPage from './pages/InterviewSetupPage.jsx';
import InterviewRoomPage from './pages/InterviewRoomPage.jsx';
import HistoryPage from './pages/HistoryPage.jsx';
import FeedbackPage from './pages/FeedbackPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import { useAuth } from './context/AuthContext.jsx';

function AuthRoute({ mode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="grid min-h-screen place-items-center text-sm text-slate-500">Loading…</div>;
  if (user) return <Navigate to="/app" replace />;
  return <AuthPage mode={mode} />;
}

function NotFoundPage() {
  return <div className="grid min-h-screen place-items-center bg-slate-50 p-6 text-center"><div><div className="text-sm font-bold uppercase tracking-widest text-brand-600">404 error</div><h1 className="mt-3 text-3xl font-bold text-slate-950">This page could not be found.</h1><p className="mt-2 text-sm text-slate-500">The page may have moved or the address may be incorrect.</p><Link to="/" className="mt-6 inline-flex rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-700">Return to homepage</Link></div></div>;
}

export default function App() {
  return <Routes>
    <Route path="/" element={<LandingPage />} />
    <Route path="/login" element={<AuthRoute mode="login" />} />
    <Route path="/register" element={<AuthRoute mode="register" />} />
    <Route element={<ProtectedRoute />}>
      <Route path="/app" element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="interview/new" element={<InterviewSetupPage />} />
        <Route path="interview/room" element={<InterviewRoomPage />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="feedback" element={<FeedbackPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>
    </Route>
    <Route path="*" element={<NotFoundPage />} />
  </Routes>;
}
