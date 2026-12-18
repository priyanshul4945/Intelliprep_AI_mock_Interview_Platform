import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FiBarChart2, FiBookOpen, FiCheckCircle, FiFileText, FiPlus, FiRefreshCw, FiTrendingUp } from 'react-icons/fi';
import { Button, EmptyState, Notice, PageTitle } from '../components/ui.jsx';
import api, { getApiError } from '../services/api.js';

function ScoreBar({ item }) {
  const score = Math.max(0, Math.min(100, Number(item.score) || 0));
  return <div className="space-y-2"><div className="flex items-center justify-between gap-3"><span className="text-sm font-semibold text-slate-700">{item.category}</span><span className="text-sm font-bold tabular-nums text-slate-900">{score}/100</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-brand-600" style={{ width: `${score}%` }}/></div>{item.notes && <p className="text-xs leading-5 text-slate-500">{item.notes}</p>}</div>;
}

export default function FeedbackPage() {
  const [searchParams] = useSearchParams();
  const interviewId = searchParams.get('interviewId');
  const [interview, setInterview] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(Boolean(interviewId));
  const [generating, setGenerating] = useState(false);
  const [message, setMessage] = useState('');

  const loadReport = useCallback(async ({ generateIfMissing = false } = {}) => {
    if (!interviewId) { setLoading(false); return; }
    setLoading(true);
    setMessage('');
    setFeedback(null);
    setInterview(null);
    try {
      const { data: interviewResult } = await api.get(`/interviews/${interviewId}`);
      setInterview(interviewResult.interview);
      try {
        const { data } = await api.get(`/feedback/${interviewId}`);
        setFeedback(data.feedback);
        return;
      } catch (feedbackError) {
        if (feedbackError.response?.status !== 404) throw feedbackError;
      }
      if (generateIfMissing && interviewResult.interview.status === 'completed') {
        setGenerating(true);
        const { data } = await api.post(`/feedback/${interviewId}/generate`, {}, { timeout: 100_000 });
        setFeedback(data.feedback);
      } else {
        setMessage(interviewResult.interview.status === 'completed'
          ? 'Your interview is complete. Generate the AI report to view your detailed assessment.'
          : 'Complete the interview before generating the final report.');
      }
    } catch (error) {
      setMessage(getApiError(error));
    } finally {
      setLoading(false);
      setGenerating(false);
    }
  }, [interviewId]);

  useEffect(() => { loadReport({ generateIfMissing: true }); }, [loadReport]);

  return <>
    <PageTitle eyebrow="Performance review" title="Interview feedback" description="Review your answer quality, strengths, gaps, and the next topics to practise." action={<Link to="/app/interview/new"><Button><FiPlus/> Practice again</Button></Link>}/>
    {loading || generating ? <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center"><div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-brand-600"/><p className="mt-4 text-sm font-semibold text-slate-700">{generating ? 'Generating your AI feedback report…' : 'Loading your interview…'}</p><p className="mt-1 text-xs text-slate-400">The report is based on the answers saved in this interview.</p></div> : feedback ? <div className="space-y-5">
      <section className="grid gap-4 md:grid-cols-[240px_1fr]">
        <div className="rounded-2xl bg-slate-950 p-6 text-white"><p className="text-xs font-semibold text-slate-400">Overall practice score</p><p className="mt-3 text-5xl font-bold tabular-nums">{feedback.overallScore}<span className="text-xl text-slate-400">/100</span></p><div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-blue-400" style={{ width: `${feedback.overallScore}%` }}/></div><p className="mt-4 text-xs leading-5 text-slate-400">{feedback.responseCount || interview?.responses?.length || 0} answers evaluated · AI-generated coaching assessment</p></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6"><div className="flex items-center gap-2"><FiTrendingUp className="text-brand-600"/><h2 className="font-bold text-slate-900">Interview summary</h2></div><p className="mt-3 text-sm leading-7 text-slate-600">{feedback.summary || 'The interview report has been generated from your saved answers.'}</p><p className="mt-4 text-xs text-slate-400">{interview?.role} · {interview?.category} · {interview?.difficulty}</p></div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6"><div className="flex items-center gap-2"><FiBarChart2 className="text-brand-600"/><h2 className="font-bold text-slate-900">Category-wise evaluation</h2></div><div className="mt-6 grid gap-5 md:grid-cols-2">{(feedback.categoryScores || []).map((item) => <ScoreBar key={item.category} item={item}/>)}</div></section>

      <section className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6"><div className="flex items-center gap-2"><FiCheckCircle className="text-emerald-600"/><h2 className="font-bold text-slate-900">Strengths</h2></div><ul className="mt-4 space-y-3">{(feedback.strengths || []).map((item, index) => <li key={index} className="flex gap-2 text-sm leading-6 text-slate-600"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500"/>{item}</li>)}</ul></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6"><div className="flex items-center gap-2"><FiRefreshCw className="text-amber-600"/><h2 className="font-bold text-slate-900">Areas to improve</h2></div><ul className="mt-4 space-y-3">{(feedback.weaknesses || []).map((item, index) => <li key={index} className="flex gap-2 text-sm leading-6 text-slate-600"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500"/>{item}</li>)}</ul></div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6"><div className="flex items-center gap-2"><FiFileText className="text-brand-600"/><h2 className="font-bold text-slate-900">Recommended action plan</h2></div><ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-6 text-slate-600">{(feedback.recommendations || []).map((item, index) => <li key={index}>{item}</li>)}</ol></section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6"><div className="flex items-center gap-2"><FiBookOpen className="text-brand-600"/><h2 className="font-bold text-slate-900">Topics to practise next</h2></div><div className="mt-4 flex flex-wrap gap-2">{(feedback.learningTopics || []).map((item, index) => <span key={index} className="rounded-full bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-700">{item}</span>)}</div></section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6"><h2 className="font-bold text-slate-900">Question-by-question review</h2><div className="mt-4 space-y-4">{(interview?.responses || []).map((item) => <article key={item._id || item.sequence} className="rounded-xl bg-slate-50 p-4"><div className="flex items-center justify-between gap-3"><p className="text-xs font-bold text-slate-500">Question {item.sequence}</p><span className="text-sm font-bold text-slate-900">{item.evaluation?.score ?? '—'}/100</span></div><p className="mt-2 text-sm font-semibold leading-6 text-slate-800">{item.question}</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{item.answer}</p>{item.evaluation?.summary && <p className="mt-3 border-t border-slate-200 pt-3 text-xs leading-5 text-slate-500">{item.evaluation.summary}</p>}{item.evaluation?.idealAnswer && <details className="mt-3"><summary className="cursor-pointer text-xs font-semibold text-brand-700">View an example of a stronger answer</summary><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{item.evaluation.idealAnswer}</p></details>}</article>)}</div></section>

      <Notice tone="info">This score is AI-generated practice guidance based on the text answers in this session. It is not an objective measure of employability, and video, facial expressions, or personality are not evaluated.</Notice>
    </div> : interviewId && interview ? <div className="space-y-5"><Notice tone="warning">{message || 'The AI report could not be generated.'}</Notice><div className="rounded-2xl border border-slate-200 bg-white p-6"><h2 className="font-bold text-slate-900">{interview.role} · {interview.category}</h2><p className="mt-2 text-sm text-slate-500">{interview.responses?.length || 0} saved answer(s) · Status: {interview.status}</p><div className="mt-5 flex flex-wrap gap-3"><Button onClick={() => loadReport({ generateIfMissing: true })} disabled={loading || interview.status !== 'completed'}><FiRefreshCw/> Retry report generation</Button><Link to="/app/history"><Button variant="secondary">Interview history</Button></Link></div></div></div> : <EmptyState icon={FiBarChart2} title="No feedback report selected" description="Complete an AI mock interview to see a detailed performance report." action={<Link to="/app/interview/new"><Button><FiFileText/> Set up an interview</Button></Link>}/>}
  </>;
}
