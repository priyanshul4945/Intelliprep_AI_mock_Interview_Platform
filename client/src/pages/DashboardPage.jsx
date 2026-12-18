import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiBarChart2, FiBookOpen, FiCalendar, FiClock, FiPlay, FiPlus, FiTarget, FiTrendingUp } from 'react-icons/fi';
import { EmptyState, Notice, PageTitle, Button } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import api, { getApiError } from '../services/api.js';

const actions = [
  { title: 'Technical interview', detail: 'Practice role-specific technical concepts', icon: FiTarget, to: '/app/interview/new', color: 'bg-blue-50 text-blue-700' },
  { title: 'HR & behavioral', detail: 'Work on structured, experience-based answers', icon: FiBookOpen, to: '/app/interview/new', color: 'bg-violet-50 text-violet-700' },
  { title: 'Review your progress', detail: 'See saved interview sessions and available reports', icon: FiBarChart2, to: '/app/history', color: 'bg-emerald-50 text-emerald-700' },
];

function formatDate(value) {
  if (!value) return 'Not started';
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value));
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.get('/users/dashboard')
      .then(({ data: result }) => { if (active) setData(result); })
      .catch((requestError) => { if (active) setError(getApiError(requestError)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const summary = data?.summary || {};
  const metrics = [
    { label: 'Completed interviews', value: summary.completedInterviews ?? '—', icon: FiCalendar, caption: 'Completed sessions saved to your account' },
    { label: 'Average score', value: summary.averageScore == null ? '—' : `${summary.averageScore}/100`, icon: FiTarget, caption: 'Available after AI evaluation is connected' },
    { label: 'Practice time', value: summary.practiceMinutes ? `${summary.practiceMinutes} min` : '—', icon: FiClock, caption: 'Actual elapsed time across completed sessions' },
    { label: 'Progress trend', value: '—', icon: FiTrendingUp, caption: 'Trend analysis will follow report generation' },
  ];

  return <>
    <PageTitle eyebrow="Your workspace" title={`Good to see you${user?.name ? `, ${user.name.split(' ')[0]}` : ''}`} description="Your interview practice activity and saved sessions." action={<Link to="/app/interview/new"><Button><FiPlus/> New interview</Button></Link>}/>
    {error && <Notice tone="warning" className="mb-6">{error}</Notice>}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map(({ label, value, icon: Icon, caption }) => <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center justify-between"><p className="text-sm font-medium text-slate-500">{label}</p><span className="grid h-9 w-9 place-items-center rounded-xl bg-slate-50 text-slate-500"><Icon size={17}/></span></div><p className="mt-4 text-3xl font-bold tracking-tight text-slate-900">{loading ? '…' : value}</p><p className="mt-1 text-xs text-slate-400">{caption}</p></div>)}
    </div>
    <div className="mt-7 grid gap-6 xl:grid-cols-[1.35fr_.85fr]">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><div className="flex items-center justify-between"><div><h2 className="font-bold text-slate-900">Recent interviews</h2><p className="mt-1 text-xs text-slate-500">Your latest saved practice sessions</p></div><Link to="/app/history" className="text-xs font-semibold text-brand-700 hover:text-brand-800">View history <FiArrowRight className="inline"/></Link></div>
        <div className="mt-5">{loading ? <p className="py-10 text-center text-sm text-slate-400">Loading your sessions…</p> : data?.recentInterviews?.length ? <div className="divide-y divide-slate-100">{data.recentInterviews.map((item) => <Link key={item._id} to={item.status === 'completed' || item.status === 'abandoned' ? `/app/feedback?interviewId=${item._id}` : `/app/interview/room?id=${item._id}`} className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"><div><p className="text-sm font-semibold text-slate-800">{item.role}</p><p className="mt-1 text-xs text-slate-500">{item.category} · {formatDate(item.createdAt)}</p></div><span className={`rounded-full px-3 py-1.5 text-[10px] font-bold capitalize ${item.status === 'completed' ? 'bg-emerald-50 text-emerald-700' : item.status === 'active' ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>{item.status}</span></Link>)}</div> : <EmptyState icon={FiClock} title="No interviews yet" description="Your saved sessions will appear here. Start by choosing the role you want to practice." action={<Link to="/app/interview/new"><Button><FiPlay/> Set up an interview</Button></Link>}/>}</div>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><h2 className="font-bold text-slate-900">Practice shortcuts</h2><p className="mt-1 text-xs text-slate-500">Choose where you want to focus.</p><div className="mt-5 space-y-3">{actions.map(({ title, detail, icon: Icon, color, to }) => <Link key={title} to={to} className="group flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-slate-200 hover:bg-slate-50"><span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${color}`}><Icon size={18}/></span><span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-slate-800">{title}</span><span className="mt-1 block text-xs leading-5 text-slate-500">{detail}</span></span><FiArrowRight className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-brand-600"/></Link>)}</div></section>
    </div>
    <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-50 text-amber-700"><FiBookOpen size={18}/></span><div><h2 className="text-sm font-bold text-slate-900">A useful way to structure behavioral answers</h2><p className="mt-1 text-xs text-slate-500">A preparation tip — not a performance assessment.</p></div></div><div className="mt-5 grid gap-3 sm:grid-cols-4">{[{n:'01',t:'Situation',d:'Set the context.'},{n:'02',t:'Task',d:'Explain your responsibility.'},{n:'03',t:'Action',d:'Describe what you did.'},{n:'04',t:'Result',d:'Share the outcome and learning.'}].map((item)=><div key={item.n} className="rounded-xl bg-slate-50 p-4"><p className="text-[10px] font-bold text-brand-600">{item.n}</p><p className="mt-2 text-sm font-bold text-slate-800">{item.t}</p><p className="mt-1 text-xs text-slate-500">{item.d}</p></div>)}</div></div>
  </>;
}
