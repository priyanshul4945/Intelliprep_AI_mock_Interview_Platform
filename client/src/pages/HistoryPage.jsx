import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiClock, FiPlus, FiRefreshCw } from 'react-icons/fi';
import { Button, EmptyState, Notice, PageTitle } from '../components/ui.jsx';
import api, { getApiError } from '../services/api.js';

function prettyDate(value) {
  return value ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) : 'Not started';
}

export default function HistoryPage() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true); setError('');
    try { const { data } = await api.get('/interviews'); setInterviews(data.interviews || []); }
    catch (requestError) { setError(getApiError(requestError)); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  return <><PageTitle eyebrow="Your practice" title="Interview history" description="Review saved sessions and revisit your practice details." action={<div className="flex gap-2"><Button variant="secondary" onClick={load} disabled={loading}><FiRefreshCw/> Refresh</Button><Link to="/app/interview/new"><Button><FiPlus/> New interview</Button></Link></div>}/>
    {error && <Notice tone="warning" className="mb-6">{error}</Notice>}
    {loading ? <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-400">Loading your interview history…</div> : interviews.length === 0 ? <EmptyState icon={FiClock} title="Your interview history is empty" description="When you create practice sessions, they will appear here with their role, date, duration, and status." action={<Link to="/app/interview/new"><Button>Configure your first interview <FiPlus/></Button></Link>}/> : <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="hidden grid-cols-[1.4fr_1fr_.7fr_.7fr] gap-4 border-b border-slate-100 bg-slate-50 px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 sm:grid"><span>Interview</span><span>Created</span><span>Duration</span><span>Status</span></div><div className="divide-y divide-slate-100">{interviews.map((item)=><div key={item._id} className="grid gap-3 px-5 py-4 sm:grid-cols-[1.4fr_1fr_.7fr_.7fr] sm:items-center sm:gap-4"><div><p className="text-sm font-semibold text-slate-900">{item.role}</p><p className="mt-1 text-xs text-slate-500">{item.category} · {item.difficulty}</p></div><p className="text-xs text-slate-500">{prettyDate(item.createdAt)}</p><p className="text-xs text-slate-500">{item.duration} minutes</p><div className="flex items-center justify-between gap-3"><span className={`rounded-full px-3 py-1.5 text-[10px] font-bold capitalize ${item.status === 'completed' ? 'bg-emerald-50 text-emerald-700' : item.status === 'active' ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>{item.status}</span>{item.status === 'draft' || item.status === 'active' ? <Link to={`/app/interview/room?id=${item._id}`} className="text-xs font-semibold text-brand-700">Resume</Link> : <Link to={`/app/feedback?interviewId=${item._id}`} className="text-xs font-semibold text-brand-700">Details</Link>}</div></div>)}</div></div>}
  </>;
}
