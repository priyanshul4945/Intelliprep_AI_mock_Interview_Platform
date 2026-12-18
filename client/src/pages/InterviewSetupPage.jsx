import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowRight, FiBriefcase, FiCheck, FiClock, FiFileText, FiTarget } from 'react-icons/fi';
import { Button, Field, Notice, PageTitle, Select, inputClass } from '../components/ui.jsx';
import api, { getApiError } from '../services/api.js';

const roleOptions = ['Software Developer','Frontend Developer','Backend Developer','Full Stack Developer','DevOps Engineer','Cloud Engineer','Data Analyst','Data Scientist','Cybersecurity Analyst','Java Developer','Python Developer','Custom job role'];
const skillOptions = ['JavaScript','React','Node.js','Python','Java','SQL','MongoDB','Docker','Kubernetes','AWS','Linux','Git'];

export default function InterviewSetupPage() {
  const navigate = useNavigate();
  const [category,setCategory] = useState('Technical Interview');
  const [role,setRole] = useState('Frontend Developer');
  const [customRole,setCustomRole] = useState('');
  const [level,setLevel] = useState('Fresher');
  const [difficulty,setDifficulty] = useState('Medium');
  const [duration,setDuration] = useState('20');
  const [skills,setSkills] = useState(['JavaScript','React']);
  const [jobDescription,setJobDescription] = useState('');
  const [error,setError] = useState('');
  const [creating,setCreating] = useState(false);

  const toggleSkill = (skill) => setSkills((current)=>current.includes(skill) ? current.filter((item)=>item!==skill) : [...current,skill]);
  const start = async (event) => {
    event.preventDefault(); setError('');
    if (role === 'Custom job role' && !customRole.trim()) { setError('Enter the custom job role you want to practice.'); return; }
    if (skills.length === 0) { setError('Select at least one skill or focus area.'); return; }
    const config = { category, role: role === 'Custom job role' ? customRole.trim() : role, level, difficulty, duration: Number(duration), skills, jobDescription };
    setCreating(true);
    try {
      const { data } = await api.post('/interviews', config);
      navigate(`/app/interview/room?id=${data.interview._id}`);
    } catch (requestError) { setError(getApiError(requestError)); }
    finally { setCreating(false); }
  };

  return <>
    <PageTitle eyebrow="Interview setup" title="Configure your practice session" description="Choose a target role and focus areas. Your configuration is saved as an interview session in your account."/>
    <div className="mb-6 flex flex-wrap gap-2"><span className="rounded-full bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700">1. Configure interview</span><span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-500">2. Practice</span><span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-500">3. Review</span></div>
    <form onSubmit={start} className="grid gap-6 xl:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-700"><FiBriefcase/></span><div><h2 className="font-bold text-slate-900">Interview details</h2><p className="mt-1 text-xs text-slate-500">Define the kind of interview you want to simulate.</p></div></div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2"><Field label="Interview category"><Select value={category} onChange={(event)=>setCategory(event.target.value)}>{['HR Interview','Technical Interview','Behavioral Interview','Coding Interview','System Design Interview','Communication Skills Interview'].map((item)=><option key={item}>{item}</option>)}</Select></Field><Field label="Target job role"><Select value={role} onChange={(event)=>setRole(event.target.value)}>{roleOptions.map((item)=><option key={item}>{item}</option>)}</Select></Field>{role==='Custom job role'&&<Field label="Custom role" className="sm:col-span-2"><input className={inputClass} value={customRole} onChange={(event)=>setCustomRole(event.target.value)} placeholder="e.g. Site Reliability Engineer" maxLength={120}/></Field>}<Field label="Experience level"><Select value={level} onChange={(event)=>setLevel(event.target.value)}>{['Beginner','Fresher','Intermediate','Experienced'].map((item)=><option key={item}>{item}</option>)}</Select></Field><Field label="Difficulty"><Select value={difficulty} onChange={(event)=>setDifficulty(event.target.value)}>{['Easy','Medium','Hard'].map((item)=><option key={item}>{item}</option>)}</Select></Field></div>
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-50 text-violet-700"><FiTarget/></span><div><h2 className="font-bold text-slate-900">Skills and focus areas</h2><p className="mt-1 text-xs text-slate-500">Select the topics you want to practice.</p></div></div><div className="mt-6 flex flex-wrap gap-2">{skillOptions.map((skill)=><button type="button" key={skill} onClick={()=>toggleSkill(skill)} className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${skills.includes(skill)?'border-brand-200 bg-brand-50 text-brand-700':'border-slate-200 bg-white text-slate-600 hover:border-slate-300'}`}>{skills.includes(skill)&&<FiCheck size={12} />}{skill}</button>)}</div><p className="mt-4 text-xs text-slate-400">Selected: {skills.length} {skills.length===1?'skill':'skills'}</p></section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><FiFileText/></span><div><h2 className="font-bold text-slate-900">Additional context <span className="font-normal text-slate-400">(optional)</span></h2><p className="mt-1 text-xs text-slate-500">Add a job description or role requirements to guide future question generation.</p></div></div><textarea className={`${inputClass} mt-6 min-h-32 resize-y`} value={jobDescription} onChange={(event)=>setJobDescription(event.target.value)} placeholder="Paste a job description or list the skills this role requires..." maxLength={5000}/><p className="mt-1 text-right text-[11px] text-slate-400">{jobDescription.length}/5000</p></section>
      </div>
      <aside className="space-y-5"><section className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-50 text-amber-700"><FiClock/></span><div><h2 className="font-bold text-slate-900">Session length</h2><p className="mt-1 text-xs text-slate-500">Choose your available time.</p></div></div><div className="mt-5 grid grid-cols-2 gap-2">{['10','20','30','45'].map((item)=><button type="button" key={item} onClick={()=>setDuration(item)} className={`rounded-xl border px-3 py-3 text-sm font-bold transition ${duration===item?'border-brand-300 bg-brand-50 text-brand-700':'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>{item} min</button>)}</div></section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-bold text-slate-900">Session summary</h2><dl className="mt-4 space-y-3 text-xs"><div className="flex justify-between gap-3"><dt className="text-slate-500">Category</dt><dd className="text-right font-semibold text-slate-800">{category}</dd></div><div className="flex justify-between gap-3"><dt className="text-slate-500">Role</dt><dd className="text-right font-semibold text-slate-800">{role==='Custom job role'?(customRole||'Custom role'):role}</dd></div><div className="flex justify-between gap-3"><dt className="text-slate-500">Level</dt><dd className="font-semibold text-slate-800">{level}</dd></div><div className="flex justify-between gap-3"><dt className="text-slate-500">Difficulty</dt><dd className="font-semibold text-slate-800">{difficulty}</dd></div><div className="flex justify-between gap-3"><dt className="text-slate-500">Duration</dt><dd className="font-semibold text-slate-800">{duration} minutes</dd></div></dl><div className="mt-5 border-t border-slate-100 pt-4"><Button type="submit" className="w-full" disabled={creating}>{creating ? 'Creating session…' : 'Continue to room'} <FiArrowRight/></Button>{error&&<p className="mt-3 text-xs text-rose-600">{error}</p>}</div></section>
        <Notice tone="info">Your AI interviewer will generate questions from your role, skills, difficulty, and job description. Configure the AI provider in server/.env before starting.</Notice>
      </aside>
    </form>
  </>;
}
