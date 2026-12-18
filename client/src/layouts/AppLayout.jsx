import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { FiBarChart2, FiBookOpen, FiClock, FiGrid, FiLogOut, FiMenu, FiSettings, FiPlus, FiX } from 'react-icons/fi';
import { Logo } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const navItems = [
  { to: '/app', label: 'Overview', icon: FiGrid, end: true },
  { to: '/app/interview/new', label: 'New interview', icon: FiPlus },
  { to: '/app/history', label: 'Interview history', icon: FiClock },
  { to: '/app/feedback', label: 'Feedback reports', icon: FiBarChart2 },
  { to: '/app/profile', label: 'Profile & settings', icon: FiSettings },
];

export default function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const title = navItems.find((item) => item.end ? location.pathname === item.to : location.pathname.startsWith(item.to))?.label || 'Workspace';
  const initials = (user?.name || 'User').split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();

  const handleLogout = async () => {
    setLoggingOut(true);
    try { await logout(); } finally { setLoggingOut(false); navigate('/login', { replace: true }); }
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-[72px] items-center justify-between border-b border-slate-100 px-5"><Logo/><button onClick={() => setMobileOpen(false)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden" aria-label="Close menu"><FiX size={20}/></button></div>
      <div className="px-4 pt-6"><p className="px-3 pb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Workspace</p><nav className="space-y-1">{navItems.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} onClick={() => setMobileOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}><Icon size={18}/>{label}</NavLink>)}</nav></div>
      <div className="mt-auto p-4"><div className="rounded-2xl bg-slate-950 p-4 text-white"><div className="flex items-center gap-2 text-xs font-semibold text-blue-200"><FiBookOpen size={14}/> Practice tip</div><p className="mt-2 text-sm font-semibold leading-5">Use specific examples when answering behavioral questions.</p><p className="mt-2 text-xs leading-5 text-slate-400">Try the STAR method: Situation, Task, Action, Result.</p></div><button onClick={handleLogout} disabled={loggingOut} className="mt-4 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-500 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50"><FiLogOut size={17}/>{loggingOut ? 'Signing out…' : 'Sign out'}</button></div>
    </div>
  );

  return <div className="min-h-screen bg-[#f7f8fc]">
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] border-r border-slate-200 lg:block">{sidebar}</aside>
    {mobileOpen && <div className="fixed inset-0 z-40 bg-slate-950/30 lg:hidden" onClick={() => setMobileOpen(false)}><aside className="h-full w-[280px] max-w-[85vw] shadow-2xl" onClick={(event) => event.stopPropagation()}>{sidebar}</aside></div>}
    <div className="lg:pl-[260px]"><header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-8"><div className="flex items-center gap-3"><button onClick={() => setMobileOpen(true)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden" aria-label="Open menu"><FiMenu size={20}/></button><div><p className="text-[11px] font-medium text-slate-400">InterviewAI / Workspace</p><p className="text-sm font-semibold text-slate-800">{title}</p></div></div><div className="flex items-center gap-3"><span className="hidden max-w-[220px] truncate text-xs font-semibold text-slate-600 sm:inline">{user?.name}</span><div className="grid h-9 w-9 place-items-center rounded-full bg-brand-100 text-xs font-bold text-brand-700" title={user?.name}>{initials}</div></div></header><main className="mx-auto max-w-[1440px] px-4 py-7 sm:px-8 sm:py-9"><Outlet/></main></div>
  </div>;
}
