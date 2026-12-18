import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight, FiLock, FiMail, FiUser } from 'react-icons/fi';
import { Button, Field, Logo, Notice, inputClass } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthPage({ mode = 'login' }) {
  const isRegister = mode === 'register';
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const handleSubmit = async (event) => {
    event.preventDefault();
    setNotice('');
    setError('');
    const next = {};
    if (isRegister && name.trim().length < 2) next.name = 'Enter your name (at least 2 characters).';
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = 'Enter a valid email address.';
    if (password.length < 8) next.password = 'Use at least 8 characters.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    try {
      if (isRegister) await register({ name: name.trim(), email: email.trim(), password });
      else await login({ email: email.trim(), password });
      navigate(location.state?.from || '/app', { replace: true });
    } catch (submitError) {
      setError(submitError.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return <div className="grid min-h-screen bg-white lg:grid-cols-[1fr_.92fr]">
    <section className="relative hidden overflow-hidden bg-slate-950 p-12 text-white lg:flex lg:flex-col lg:justify-between"><div className="absolute -right-28 -top-20 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl"/><div className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl"/><div className="relative"><Logo light/><div className="mt-28 max-w-xl"><p className="text-xs font-bold uppercase tracking-[.18em] text-blue-300">Interview preparation, rethought</p><h1 className="mt-5 text-5xl font-bold leading-[1.1] tracking-tight">Turn preparation into <span className="text-blue-300">progress.</span></h1><p className="mt-6 max-w-md text-base leading-8 text-slate-400">Build a steady interview practice habit, focus on your target role, and learn from every answer.</p></div></div><div className="relative flex items-center gap-3 text-xs text-slate-400"><span className="h-2 w-2 rounded-full bg-emerald-400"/>Designed for students, freshers, and professionals.</div></section>
    <section className="flex min-h-screen flex-col px-5 py-7 sm:px-10 lg:px-16"><div className="flex items-center justify-between lg:justify-end"><div className="lg:hidden"><Logo/></div><Link to="/" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-900"><FiArrowLeft/> Back to website</Link></div><div className="mx-auto my-auto w-full max-w-[420px] py-12"><p className="text-xs font-bold uppercase tracking-[.16em] text-brand-600">{isRegister ? 'Create your workspace' : 'Welcome back'}</p><h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">{isRegister ? 'Create an account' : 'Sign in to InterviewAI'}</h2><p className="mt-2 text-sm leading-6 text-slate-500">{isRegister ? 'Set up your space for focused interview practice.' : 'Continue building your interview preparation routine.'}</p>
      <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
        {isRegister && <Field label="Full name" error={errors.name}><div className="relative"><FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"/><input className={`${inputClass} pl-10`} value={name} onChange={(e)=>setName(e.target.value)} placeholder="Your name" autoComplete="name" maxLength={80}/></div></Field>}
        <Field label="Email address" error={errors.email}><div className="relative"><FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"/><input className={`${inputClass} pl-10`} type="email" value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email"/></div></Field>
        <Field label="Password" hint="At least 8 characters." error={errors.password}><div className="relative"><FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"/><input className={`${inputClass} pl-10`} type="password" value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="Enter your password" autoComplete={isRegister ? 'new-password' : 'current-password'} maxLength={128}/></div></Field>
        {!isRegister && <div className="flex justify-end"><button type="button" onClick={()=>setNotice('Password reset email delivery is not configured yet. Use your current password to sign in; password-reset will be added when an email provider is connected.')} className="text-xs font-semibold text-brand-700 hover:text-brand-800">Forgot password?</button></div>}
        <Button type="submit" className="w-full !py-3" disabled={submitting}>{submitting ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'} <FiArrowRight/></Button>
      </form>
      {error && <Notice className="mt-5" tone="warning">{error}</Notice>}
      {notice && <Notice className="mt-5" tone="info">{notice}</Notice>}
      <p className="mt-7 text-center text-sm text-slate-500">{isRegister ? 'Already have an account?' : "Don't have an account?"} <Link className="font-semibold text-brand-700 hover:text-brand-800" to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create account'}</Link></p>
      <p className="mt-8 text-center text-[11px] leading-5 text-slate-400">Your session is maintained using a secure, HTTP-only cookie. Passwords are hashed before storage.</p>
    </div></section>
  </div>;
}
