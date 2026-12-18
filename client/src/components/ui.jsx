import { Link } from 'react-router-dom';
import { FiActivity, FiArrowRight, FiCheck, FiChevronDown, FiLoader } from 'react-icons/fi';

export function Logo({ light = false, compact = false }) {
  return (
    <Link to="/" className={`inline-flex items-center gap-2.5 font-bold tracking-tight ${light ? 'text-white' : 'text-slate-950'}`}>
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white shadow-sm"><FiActivity size={19} /></span>
      {!compact && <span className="text-[17px]">Interview<span className={light ? 'text-blue-200' : 'text-brand-600'}>AI</span></span>}
    </Link>
  );
}

export function Button({ children, variant = 'primary', className = '', type = 'button', disabled = false, ...props }) {
  const variants = {
    primary: 'bg-brand-600 text-white shadow-sm hover:bg-brand-700 focus-visible:ring-brand-300',
    secondary: 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 focus-visible:ring-slate-200',
    subtle: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-slate-200',
    dark: 'bg-slate-950 text-white hover:bg-slate-800 focus-visible:ring-slate-400',
    danger: 'bg-rose-600 text-white hover:bg-rose-700 focus-visible:ring-rose-200',
  };
  return <button type={type} disabled={disabled} className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`} {...props}>{children}</button>;
}

export function PageTitle({ eyebrow, title, description, action }) {
  return (
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="mb-2 text-xs font-bold uppercase tracking-[0.15em] text-brand-600">{eyebrow}</p>}
        <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-[28px]">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Field({ label, hint, error, children, className = '' }) {
  return <label className={`block ${className}`}>
    <span className="mb-2 block text-sm font-semibold text-slate-700">{label}</span>
    {children}
    {hint && !error && <span className="mt-1.5 block text-xs text-slate-500">{hint}</span>}
    {error && <span className="mt-1.5 block text-xs text-rose-600">{error}</span>}
  </label>;
}

export const inputClass = 'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-brand-500 focus:ring-4 focus:ring-brand-100';

export function Select({ className = '', children, ...props }) {
  return <div className="relative"><select className={`${inputClass} appearance-none pr-10 ${className}`} {...props}>{children}</select><FiChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} /></div>;
}

export function Notice({ children, tone = 'info', className = '' }) {
  const tones = {
    info: 'border-blue-100 bg-blue-50 text-blue-800',
    warning: 'border-amber-100 bg-amber-50 text-amber-800',
    success: 'border-emerald-100 bg-emerald-50 text-emerald-800',
    neutral: 'border-slate-200 bg-slate-50 text-slate-600',
  };
  return <div className={`rounded-xl border px-4 py-3 text-sm leading-6 ${tones[tone]} ${className}`}>{children}</div>;
}

export function EmptyState({ icon: Icon = FiActivity, title, description, action }) {
  return <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-10 text-center">
    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-500"><Icon size={22} /></span>
    <h3 className="mt-4 font-semibold text-slate-900">{title}</h3>
    <p className="mt-1 max-w-sm text-sm leading-6 text-slate-500">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>;
}

export function StepPill({ number, active, complete, children }) {
  return <div className={`flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold ${active ? 'bg-brand-50 text-brand-700' : complete ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
    <span className="grid h-5 w-5 place-items-center rounded-full bg-white text-[10px] shadow-sm">{complete ? <FiCheck size={12} /> : number}</span>{children}
  </div>;
}

export function LoadingLabel({ children = 'Loading' }) {
  return <span className="inline-flex items-center gap-2"><FiLoader className="animate-spin" />{children}</span>;
}
