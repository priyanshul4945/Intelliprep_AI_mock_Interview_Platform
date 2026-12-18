import { Link } from 'react-router-dom';
import { FiArrowRight, FiCheckCircle, FiChevronRight, FiCode, FiMessageCircle, FiMic, FiPlayCircle, FiShield, FiTarget, FiTrendingUp } from 'react-icons/fi';
import { Button, Logo } from '../components/ui.jsx';

const features = [
  { icon: FiTarget, title: 'Practice for your role', text: 'Choose a target role, interview type, experience level, and skills to shape a focused practice session.' },
  { icon: FiMessageCircle, title: 'Follow the conversation', text: 'Work through a structured interview flow designed to move beyond memorized question lists.' },
  { icon: FiTrendingUp, title: 'Understand your next step', text: 'Review response quality, identify gaps, and turn each practice session into a learning plan.' },
];
const roles = ['Software Developer', 'Frontend Developer', 'Backend Developer', 'DevOps Engineer', 'Cloud Engineer', 'Data Analyst'];

export default function LandingPage() {
  return <div className="overflow-hidden bg-white text-slate-900">
    <header className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
      <Logo />
      <nav className="hidden items-center gap-8 text-sm font-medium text-slate-500 md:flex"><a href="#features" className="hover:text-slate-900">Features</a><a href="#how-it-works" className="hover:text-slate-900">How it works</a><a href="#roles" className="hover:text-slate-900">Interview roles</a></nav>
      <div className="flex items-center gap-2 sm:gap-3"><Link to="/login" className="hidden px-3 py-2 text-sm font-semibold text-slate-600 hover:text-slate-900 sm:inline-flex">Log in</Link><Link to="/register"><Button className="!min-h-9 !px-4 !py-2 text-xs sm:text-sm">Get started <FiArrowRight /></Button></Link></div>
    </header>

    <section className="relative border-b border-slate-100 bg-[#f7f9ff]">
      <div className="pointer-events-none absolute -right-28 top-0 h-[460px] w-[460px] rounded-full bg-blue-200/40 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[1.04fr_.96fr] lg:py-28">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-3.5 py-2 text-xs font-semibold text-brand-700 shadow-sm"><span className="h-2 w-2 rounded-full bg-emerald-500" /> A more intentional way to prepare</div>
          <h1 className="mt-7 max-w-2xl text-[42px] font-bold leading-[1.08] tracking-[-0.04em] text-slate-950 sm:text-6xl">Make your next interview feel like <span className="text-brand-600">practice.</span></h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">Build interview confidence through role-focused practice, thoughtful questions, and clear feedback on the answers you give.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link to="/register"><Button className="!px-6 !py-3">Start practicing <FiArrowRight /></Button></Link><a href="#how-it-works"><Button variant="secondary" className="!px-6 !py-3"><FiPlayCircle /> See how it works</Button></a></div>
          <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-500"><span className="inline-flex items-center gap-1.5"><FiCheckCircle className="text-emerald-500" /> Role-specific sessions</span><span className="inline-flex items-center gap-1.5"><FiCheckCircle className="text-emerald-500" /> Practice at your pace</span><span className="inline-flex items-center gap-1.5"><FiCheckCircle className="text-emerald-500" /> Actionable review</span></div>
        </div>
        <div className="relative mx-auto w-full max-w-[540px]">
          <div className="absolute -inset-5 rounded-[34px] bg-gradient-to-br from-blue-100 via-white to-cyan-100 blur-xl" />
          <div className="relative rounded-[26px] border border-slate-200 bg-white p-4 shadow-[0_24px_80px_rgba(20,40,90,.12)] sm:p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4"><div><p className="text-sm font-bold text-slate-900">Interview room</p><p className="mt-1 text-xs text-slate-500">Illustrative product preview</p></div><span className="rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-bold text-emerald-700">DESIGN PREVIEW</span></div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="flex min-h-[190px] flex-col items-center justify-center rounded-2xl bg-[#111b31] p-4 text-center text-white"><div className="grid h-[66px] w-[66px] place-items-center rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 text-xl font-bold shadow-lg">AI</div><p className="mt-3 text-sm font-semibold">AI interviewer</p><p className="mt-1 text-[11px] text-slate-300">Technical interviewer</p><div className="mt-3 flex gap-1"><span className="h-1 w-1 rounded-full bg-blue-300"/><span className="h-1 w-1 rounded-full bg-blue-300"/><span className="h-1 w-1 rounded-full bg-blue-300"/></div></div>
              <div className="flex min-h-[190px] flex-col items-center justify-center rounded-2xl bg-slate-100 p-4 text-center"><div className="grid h-[66px] w-[66px] place-items-center rounded-full bg-white text-slate-400"><FiMic size={25}/></div><p className="mt-3 text-sm font-semibold text-slate-800">Candidate</p><p className="mt-1 text-[11px] text-slate-500">Voice or text response</p><span className="mt-3 rounded-full bg-white px-3 py-1 text-[10px] font-medium text-slate-500">Camera optional</span></div>
            </div>
            <div className="mt-4 rounded-2xl border border-blue-100 bg-blue-50/70 p-4"><div className="flex items-center justify-between"><span className="text-[10px] font-bold uppercase tracking-wider text-brand-700">Example question</span><span className="text-[10px] text-slate-400">Frontend · React</span></div><p className="mt-2 text-sm font-semibold leading-6 text-slate-800">“How would you approach managing shared state in a growing React application?”</p></div>
          </div>
          <div className="absolute -bottom-5 -left-5 hidden items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-soft sm:flex"><span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-emerald-600"><FiShield size={18}/></span><div><p className="text-xs font-bold text-slate-800">Your practice, your pace</p><p className="mt-0.5 text-[10px] text-slate-500">Review before you repeat</p></div></div>
        </div>
      </div>
    </section>

    <section id="features" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
      <div className="max-w-2xl"><p className="text-xs font-bold uppercase tracking-[.16em] text-brand-600">Practice with purpose</p><h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">More than a list of interview questions.</h2><p className="mt-4 text-sm leading-7 text-slate-500">Prepare around the role you want, reflect on how you answer, and make your next practice session count.</p></div>
      <div className="mt-10 grid gap-5 md:grid-cols-3">{features.map(({icon: Icon,title,text},i)=><article key={title} className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-soft"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600"><Icon size={21}/></span><p className="mt-6 text-[10px] font-bold uppercase tracking-widest text-slate-400">0{i+1}</p><h3 className="mt-2 text-lg font-bold text-slate-900">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{text}</p></article>)}</div>
    </section>

    <section id="how-it-works" className="bg-[#f7f9ff] py-20 sm:py-24"><div className="mx-auto max-w-7xl px-5 sm:px-8"><div className="mx-auto max-w-2xl text-center"><p className="text-xs font-bold uppercase tracking-[.16em] text-brand-600">How it works</p><h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">A simple loop for getting better.</h2></div><div className="mt-12 grid gap-5 md:grid-cols-3">{[{n:'01',t:'Set your target',d:'Choose the job role, interview type, experience level, and focus areas.'},{n:'02',t:'Work through questions',d:'Practice explaining your thinking in a structured interview setting.'},{n:'03',t:'Review and improve',d:'Use feedback to identify what went well and what to work on next.'}].map(x=><div key={x.n} className="rounded-2xl border border-slate-200 bg-white p-6"><span className="text-sm font-bold text-brand-600">{x.n}</span><h3 className="mt-5 text-lg font-bold">{x.t}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{x.d}</p></div>)}</div></div></section>

    <section id="roles" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24"><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-brand-600">Flexible preparation</p><h2 className="mt-3 text-3xl font-bold tracking-tight">Practice for the role you want.</h2><p className="mt-3 text-sm text-slate-500">Start with a common role or define your own interview focus.</p></div><Link to="/register" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-800">Explore the workspace <FiChevronRight /></Link></div><div className="mt-8 flex flex-wrap gap-2.5">{roles.map((role)=><span key={role} className="rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600">{role}</span>)}</div></section>

    <section className="px-5 pb-20 sm:px-8"><div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-7 rounded-[28px] bg-slate-950 px-7 py-10 text-white sm:px-12 sm:py-12 lg:flex-row lg:items-center"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-blue-300">Take the first step</p><h2 className="mt-3 max-w-xl text-3xl font-bold tracking-tight">Your next interview starts with one practice session.</h2><p className="mt-3 text-sm leading-6 text-slate-400">Set a target role and build a repeatable preparation routine.</p></div><Link to="/register"><Button className="!bg-white !text-slate-950 hover:!bg-blue-50">Create your workspace <FiArrowRight /></Button></Link></div></section>
    <footer className="border-t border-slate-100"><div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-7 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8"><Logo/><span>© {new Date().getFullYear()} InterviewAI. Built for thoughtful interview practice.</span><div className="flex gap-5"><Link to="/login" className="hover:text-slate-900">Log in</Link><Link to="/register" className="hover:text-slate-900">Create account</Link></div></div></footer>
  </div>;
}
