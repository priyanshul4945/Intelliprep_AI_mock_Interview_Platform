import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiUser, FiSave, FiShield, FiLock, FiTrash2 } from 'react-icons/fi';
import { Button, Field, Notice, PageTitle, inputClass } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import api, { getApiError } from '../services/api.js';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [role, setRole] = useState(user?.targetRole || '');
  const [education, setEducation] = useState(user?.education || '');
  const [experienceLevel, setExperienceLevel] = useState(user?.experienceLevel || '');
  const [skills, setSkills] = useState((user?.skills || []).join(', '));
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setName(user?.name || ''); setEmail(user?.email || ''); setRole(user?.targetRole || '');
    setEducation(user?.education || ''); setExperienceLevel(user?.experienceLevel || ''); setSkills((user?.skills || []).join(', '));
  }, [user]);

  const save = async (event) => {
    event.preventDefault(); setMessage(''); setError(''); setSaving(true);
    try {
      const { data } = await api.put('/users/profile', {
        name: name.trim(), targetRole: role.trim(), education: education.trim(), experienceLevel,
        skills: skills.split(',').map((item) => item.trim()).filter(Boolean),
      });
      updateUser(data.user); setMessage('Your profile has been saved.');
    } catch (requestError) { setError(getApiError(requestError)); }
    finally { setSaving(false); }
  };

  return <><PageTitle eyebrow="Account" title="Profile & settings" description="Manage the details that can help tailor your interview practice."/>
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <form onSubmit={save} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-700"><FiUser/></span><div><h2 className="font-bold">Personal information</h2><p className="mt-1 text-xs text-slate-500">These details are saved to your account.</p></div></div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2"><Field label="Full name"><input className={inputClass} value={name} onChange={(event)=>setName(event.target.value)} placeholder="Enter your name" required minLength={2} maxLength={80}/></Field><Field label="Email address" hint="Email address cannot be changed here."><input className={`${inputClass} bg-slate-50 text-slate-500`} type="email" value={email} readOnly/></Field><Field label="Target job role"><input className={inputClass} value={role} onChange={(event)=>setRole(event.target.value)} placeholder="e.g. Cloud / DevOps Engineer" maxLength={100}/></Field><Field label="Experience level"><select className={inputClass} value={experienceLevel} onChange={(event)=>setExperienceLevel(event.target.value)}><option value="">Not specified</option>{['Beginner','Fresher','Intermediate','Experienced'].map((item)=><option key={item}>{item}</option>)}</select></Field><Field label="Education" className="sm:col-span-2"><input className={inputClass} value={education} onChange={(event)=>setEducation(event.target.value)} placeholder="Degree, college, or qualification" maxLength={200}/></Field><Field label="Skills (comma-separated)" className="sm:col-span-2"><input className={inputClass} value={skills} onChange={(event)=>setSkills(event.target.value)} placeholder="JavaScript, React, Node.js, Docker"/></Field></div>
        <div className="mt-6 flex flex-wrap items-center gap-3"><Button type="submit" disabled={saving}><FiSave/>{saving ? 'Saving…' : 'Save changes'}</Button>{message && <span className="text-xs text-emerald-700">{message}</span>}{error && <span className="text-xs text-rose-600">{error}</span>}</div>
      </form>
      <div className="space-y-5">
        <section className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center gap-2"><FiShield className="text-emerald-600"/><h2 className="text-sm font-bold">Account security</h2></div><p className="mt-3 text-xs leading-5 text-slate-500">Your session uses an HTTP-only authentication cookie. Changing your password signs out other active sessions.</p>
          <form onSubmit={async (event) => { event.preventDefault(); setPasswordMessage(''); setPasswordError(''); setChangingPassword(true); try { const { data } = await api.post('/auth/change-password', { currentPassword, newPassword }); updateUser(data.user); setCurrentPassword(''); setNewPassword(''); setPasswordMessage(data.message); } catch (requestError) { setPasswordError(getApiError(requestError)); } finally { setChangingPassword(false); } }} className="mt-4 space-y-3">
            <Field label="Current password"><input className={inputClass} type="password" autoComplete="current-password" value={currentPassword} onChange={(event)=>setCurrentPassword(event.target.value)} required maxLength={128}/></Field>
            <Field label="New password" hint="Use 8–128 characters."><input className={inputClass} type="password" autoComplete="new-password" value={newPassword} onChange={(event)=>setNewPassword(event.target.value)} required minLength={8} maxLength={128}/></Field>
            <Button type="submit" variant="secondary" className="w-full" disabled={changingPassword || !currentPassword || newPassword.length < 8}><FiLock/>{changingPassword ? 'Updating…' : 'Change password'}</Button>
            {passwordMessage && <p className="text-xs text-emerald-700">{passwordMessage}</p>}{passwordError && <p className="text-xs text-rose-600">{passwordError}</p>}
          </form>
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="text-sm font-bold">Resume</h2><p className="mt-2 text-xs leading-5 text-slate-500">Resume upload and parsing are planned for a later integration phase. No file is uploaded in this version.</p><span className="mt-4 inline-flex rounded-full bg-slate-100 px-3 py-1.5 text-[10px] font-semibold text-slate-500">Not enabled</span></section>
        <section className="rounded-2xl border border-rose-200 bg-white p-5"><h2 className="text-sm font-bold text-rose-700">Danger zone</h2><p className="mt-2 text-xs leading-5 text-slate-500">Delete your account and all associated interview sessions, saved answers, and feedback records. This action cannot be undone.</p><Button type="button" variant="danger" className="mt-4 w-full" disabled={deleting} onClick={async () => { if (!window.confirm('Permanently delete your account and all interview data? This cannot be undone.')) return; setDeleting(true); try { await api.delete('/users/account'); updateUser(null); navigate('/', { replace: true }); } catch (requestError) { setError(getApiError(requestError)); } finally { setDeleting(false); } }}><FiTrash2/>{deleting ? 'Deleting…' : 'Delete account'}</Button></section>
      </div>
    </div>
  </>;
}
