import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  FiArrowLeft, FiCamera, FiCameraOff, FiClock, FiInfo, FiMic, FiMicOff,
  FiPhoneOff, FiRefreshCw, FiSend, FiShield, FiStar, FiVolume2, FiVolumeX,
} from 'react-icons/fi';
import { Button, Notice, Select } from '../components/ui.jsx';
import api, { getApiError } from '../services/api.js';

const SpeechRecognitionAPI = typeof window !== 'undefined'
  ? (window.SpeechRecognition || window.webkitSpeechRecognition)
  : null;
const speechRecognitionSupported = Boolean(SpeechRecognitionAPI);
const speechSynthesisSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

const recognitionErrorMessage = (code) => {
  const messages = {
    'not-allowed': 'Microphone permission was denied. Allow microphone access in your browser settings and try again.',
    'service-not-allowed': 'The browser speech recognition service is unavailable or blocked.',
    'audio-capture': 'No microphone was found. Connect a microphone and try again.',
    'no-speech': 'No speech was detected. Check your microphone and try again.',
    network: 'The browser speech recognition service could not be reached. Check your internet connection.',
    'language-not-supported': 'The selected recognition language is not supported by this browser.',
  };
  return messages[code] || `Speech recognition stopped (${code}). You can retry or type your answer.`;
};

export default function InterviewRoomPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const interviewId = searchParams.get('id');
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const recognitionRef = useRef(null);
  const answerRef = useRef('');
  const transcriptRef = useRef('');
  const currentQuestionRef = useRef('');
  const utteranceRef = useRef(null);

  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [question, setQuestion] = useState('');
  const [openingLine, setOpeningLine] = useState('');
  const [answer, setAnswer] = useState('');
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [listening, setListening] = useState(false);
  const [speechError, setSpeechError] = useState('');
  const [speechLanguage, setSpeechLanguage] = useState('en-IN');
  const [voiceOutputEnabled, setVoiceOutputEnabled] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [savedResponses, setSavedResponses] = useState([]);
  const [latestEvaluation, setLatestEvaluation] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [config, setConfig] = useState(null);
  const [starting, setStarting] = useState(true);
  const [saving, setSaving] = useState(false);
  const [ending, setEnding] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('draft');

  useEffect(() => {
    let active = true;
    if (!interviewId) { navigate('/app/interview/new', { replace: true }); return undefined; }
    const initialize = async () => {
      try {
        const { data: sessionData } = await api.get(`/interviews/${interviewId}`);
        if (!active) return;
        setConfig(sessionData.interview);
        setSavedResponses(sessionData.responses || []);
        if (sessionData.interview.status === 'completed') {
          navigate(`/app/feedback?interviewId=${interviewId}`, { replace: true });
          return;
        }
        const { data: startedData } = await api.post(`/interviews/${interviewId}/start`, {}, { timeout: 100_000 });
        if (!active) return;
        setConfig(startedData.interview);
        setQuestion(startedData.interview.currentQuestion || '');
        setOpeningLine(startedData.interview.openingLine || 'Welcome. Let us begin.');
        setStatus(startedData.interview.status);
        if (startedData.interview.startedAt) {
          setElapsed(Math.max(0, Math.floor((Date.now() - new Date(startedData.interview.startedAt).getTime()) / 1000)));
        }
      } catch (requestError) {
        if (active) setError(getApiError(requestError));
      } finally { if (active) setStarting(false); }
    };
    initialize();
    return () => { active = false; };
  }, [interviewId, navigate]);

  useEffect(() => {
    if (status !== 'active') return undefined;
    const id = window.setInterval(() => setElapsed((value) => value + 1), 1000);
    return () => window.clearInterval(id);
  }, [status]);

  useEffect(() => { answerRef.current = answer; }, [answer]);
  useEffect(() => { currentQuestionRef.current = question; }, [question]);
  useEffect(() => {
    if (videoRef.current && streamRef.current) videoRef.current.srcObject = streamRef.current;
  }, [cameraOn]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) streamRef.current.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraOn(false);
  }, []);

  const stopRecognition = useCallback(() => {
    const recognition = recognitionRef.current;
    if (recognition) {
      recognitionRef.current = null;
      try { recognition.stop(); } catch { /* Recognition may already have stopped. */ }
    }
    setListening(false);
    setInterimTranscript('');
  }, []);

  const stopInterviewerVoice = useCallback(() => {
    if (speechSynthesisSupported) window.speechSynthesis.cancel();
    utteranceRef.current = null;
    setSpeaking(false);
  }, []);

  useEffect(() => () => {
    if (recognitionRef.current) {
      recognitionRef.current.onresult = null;
      recognitionRef.current.onerror = null;
      recognitionRef.current.onend = null;
      try { recognitionRef.current.abort(); } catch { /* Ignore cleanup errors. */ }
    }
    if (streamRef.current) streamRef.current.getTracks().forEach((track) => track.stop());
    if (speechSynthesisSupported) window.speechSynthesis.cancel();
  }, []);

  const speakText = useCallback((textToSpeak) => {
    if (!speechSynthesisSupported || !textToSpeak?.trim()) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToSpeak.trim());
    utterance.lang = speechLanguage;
    utterance.rate = 0.96;
    utterance.pitch = 1;
    utterance.volume = 1;
    const voices = window.speechSynthesis.getVoices();
    const preferredPrefix = speechLanguage.toLowerCase().split('-')[0];
    const matchingVoice = voices.find((voice) => voice.lang?.toLowerCase() === speechLanguage.toLowerCase())
      || voices.find((voice) => voice.lang?.toLowerCase().startsWith(preferredPrefix));
    if (matchingVoice) utterance.voice = matchingVoice;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => { setSpeaking(false); utteranceRef.current = null; };
    utterance.onerror = () => { setSpeaking(false); utteranceRef.current = null; };
    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [speechLanguage]);

  useEffect(() => {
    if (!voiceOutputEnabled || !question.trim() || status !== 'active') return;
    const fullPrompt = [openingLine, question].filter(Boolean).join('. ');
    speakText(fullPrompt);
  }, [question, openingLine, voiceOutputEnabled, status, speakText]);

  const formatTime = (total) => `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;

  const enableCamera = async () => {
    setCameraError('');
    if (cameraOn) { stopCamera(); return; }
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera access is unavailable in this browser or context. Open the app on localhost or HTTPS.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      streamRef.current = stream;
      setCameraOn(true);
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (mediaError) {
      setCameraError(mediaError.name === 'NotAllowedError'
        ? 'Camera permission was denied. Allow camera access in your browser settings and try again.'
        : mediaError.name === 'NotFoundError'
          ? 'No camera was found. Connect a camera and try again.'
          : 'Could not access the camera. Check that it is connected and not being used by another app.');
    }
  };

  const startListening = () => {
    setSpeechError('');
    if (!speechRecognitionSupported) {
      setSpeechError('Speech recognition is not supported in this browser. Use the text box to answer, or try a recent version of Chrome or Edge.');
      return;
    }
    if (recognitionRef.current) return;
    try {
      const recognition = new SpeechRecognitionAPI();
      recognition.lang = speechLanguage;
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.onstart = () => setListening(true);
      recognition.onresult = (event) => {
        let finalChunk = '';
        let interimChunk = '';
        for (let index = event.resultIndex; index < event.results.length; index += 1) {
          const result = event.results[index];
          const phrase = result[0]?.transcript || '';
          if (result.isFinal) finalChunk += `${phrase} `;
          else interimChunk += phrase;
        }
        if (finalChunk.trim()) {
          const previousAnswer = answerRef.current.trim();
          const nextAnswer = [previousAnswer, finalChunk.trim()].filter(Boolean).join(' ');
          const nextTranscript = [transcriptRef.current.trim(), finalChunk.trim()].filter(Boolean).join(' ');
          answerRef.current = nextAnswer;
          transcriptRef.current = nextTranscript;
          setAnswer(nextAnswer);
          setTranscript(nextTranscript);
        }
        setInterimTranscript(interimChunk.trim());
      };
      recognition.onerror = (event) => {
        setSpeechError(recognitionErrorMessage(event.error));
        setListening(false);
      };
      recognition.onend = () => {
        if (recognitionRef.current === recognition) recognitionRef.current = null;
        setListening(false);
        setInterimTranscript('');
      };
      recognitionRef.current = recognition;
      recognition.start();
    } catch (recognitionError) {
      recognitionRef.current = null;
      setListening(false);
      setSpeechError(recognitionError.name === 'InvalidStateError'
        ? 'Speech recognition is already running. Stop it before starting again.'
        : 'Could not start speech recognition. Check microphone permissions and try again.');
    }
  };

  const submitAnswer = async (event) => {
    event.preventDefault();
    if (!answer.trim() || !question.trim() || !config?.currentQuestionNumber) return;
    stopRecognition();
    stopInterviewerVoice();
    setSaving(true);
    setError('');
    try {
      const sequence = config.currentQuestionNumber;
      const { data } = await api.post(`/interviews/${interviewId}/answer`, {
        sequence,
        answer: answer.trim(),
        transcript: transcriptRef.current.trim(),
      }, { timeout: 100_000 });
      setSavedResponses((items) => [...items.filter((item) => item.sequence !== sequence), data.response]);
      setLatestEvaluation(data.response.evaluation || null);
      setOpeningLine('Thank you. Let us explore the next point.');
      setAnswer('');
      answerRef.current = '';
      setTranscript('');
      transcriptRef.current = '';
      setQuestion(data.nextQuestion || '');
      setConfig((current) => current ? ({
        ...current,
        currentQuestion: data.nextQuestion || '',
        currentQuestionNumber: data.nextQuestionNumber,
      }) : current);
    } catch (requestError) { setError(getApiError(requestError)); }
    finally { setSaving(false); }
  };

  const endInterview = async () => {
    setEnding(true);
    setError('');
    stopRecognition();
    stopInterviewerVoice();
    stopCamera();
    try {
      await api.post(`/interviews/${interviewId}/end`);
      setStatus('completed');
      navigate(`/app/feedback?interviewId=${interviewId}`);
    } catch (requestError) {
      setError(getApiError(requestError));
      setEnding(false);
    }
  };

  const questionLimit = config?.questionLimit || 6;
  const answeredCount = savedResponses.length;
  const hasQuestion = Boolean(question.trim()) && status === 'active';

  return <div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <Link to="/app/interview/new" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-900"><FiArrowLeft /> Interview setup</Link>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-950">AI interview room</h1>
        <p className="mt-1 text-xs text-slate-500">{config ? `${config.role} · ${config.category} · ${config.level}` : 'Loading interview session…'}</p>
      </div>
      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600"><FiClock />{formatTime(elapsed)} elapsed</div>
    </div>

    <Notice tone="info"><strong>Voice-enabled practice:</strong> The interviewer can speak questions and your browser can transcribe spoken answers. Webcam preview is optional. Your app backend receives answer text and transcript, not raw audio or video. Browser speech services may process audio according to your browser provider's privacy policy. Scores are coaching feedback, not a prediction of job performance.</Notice>
    {error && <Notice tone="warning">{error}</Notice>}

    {starting ? <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-400">Connecting to the AI interviewer and preparing your first question…</div> : <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
      <div className="space-y-5">
        <div className="grid gap-4 md:grid-cols-2">
          <section className="relative flex min-h-[240px] flex-col items-center justify-center overflow-hidden rounded-2xl bg-slate-950 p-7 text-center text-white">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(72,104,220,.3),transparent_55%)]" />
            <div className={`relative grid h-24 w-24 place-items-center rounded-full border border-white/10 bg-gradient-to-br from-blue-400 to-indigo-700 text-2xl font-bold shadow-2xl ${speaking ? 'ring-4 ring-blue-300/40' : ''}`}>AI</div>
            <p className="relative mt-5 text-sm font-bold">AI Interviewer</p>
            <p className="relative mt-1 text-xs text-slate-400">Adaptive interview engine</p>
            <div className="relative mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[10px] font-semibold text-emerald-200"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> {speaking ? 'Speaking' : 'Ready for your answer'}</div>
            <div className="absolute bottom-4 left-4 flex items-center gap-2 text-xs text-slate-400"><FiStar /> Questions adapt to your answers</div>
          </section>
          <section className="relative flex min-h-[240px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 p-4 text-center">
            {cameraOn ? <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 h-full w-full object-cover" /> : <><div className="grid h-20 w-20 place-items-center rounded-full bg-white text-slate-400"><FiCamera size={27} /></div><p className="mt-4 text-sm font-bold text-slate-800">Your camera preview</p><p className="mt-1 max-w-[220px] text-xs leading-5 text-slate-500">Camera is optional. Enable it only when you are comfortable.</p></>}
            <div className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-semibold text-slate-600">{cameraOn ? 'Camera on · local preview' : 'Camera off'}</div>
          </section>
        </div>

        {cameraError && <Notice tone="warning">{cameraError}</Notice>}
        {speechError && <Notice tone="warning">{speechError}</Notice>}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div><p className="text-[10px] font-bold uppercase tracking-wider text-brand-600">Question {Math.min(config?.currentQuestionNumber || answeredCount + 1, questionLimit)} of {questionLimit}</p><h2 className="mt-2 text-sm font-semibold text-slate-700">{openingLine || 'The interviewer is ready for your response.'}</h2></div>
            <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-semibold text-emerald-700">AI-generated</span>
          </div>
          {hasQuestion ? <p className="mt-4 rounded-xl bg-slate-50 p-4 text-base font-semibold leading-7 text-slate-900">{question}</p> : <div className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm leading-6 text-emerald-900">You have reached the end of the generated question sequence or the time target. End the interview to create your report.</div>}
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="secondary" disabled={!hasQuestion || !speechSynthesisSupported} onClick={() => speakText([openingLine, question].filter(Boolean).join('. '))}><FiRefreshCw /> Repeat question</Button>
            {!voiceOutputEnabled
              ? <Button variant="secondary" disabled={!speechSynthesisSupported || !hasQuestion} onClick={() => setVoiceOutputEnabled(true)}><FiVolume2 /> Enable interviewer voice</Button>
              : <Button variant="secondary" onClick={() => { setVoiceOutputEnabled(false); stopInterviewerVoice(); }}><FiVolumeX /> Turn interviewer voice off</Button>}
          </div>
          {!speechSynthesisSupported && <p className="mt-2 text-[11px] text-slate-400">Spoken interviewer audio is not supported in this browser. You can continue with text.</p>}
        </section>

        {latestEvaluation && <section className="rounded-2xl border border-brand-100 bg-brand-50/50 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-wider text-brand-700">Answer feedback</p><h2 className="mt-1 font-bold text-slate-900">Your last answer: {latestEvaluation.score}/100</h2></div><FiStar className="text-brand-600" size={22} /></div>
          {latestEvaluation.summary && <p className="mt-3 text-sm leading-6 text-slate-700">{latestEvaluation.summary}</p>}
          <div className="mt-4 grid gap-4 sm:grid-cols-2"><div><p className="text-xs font-bold text-emerald-800">What worked</p><ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-5 text-slate-700">{(latestEvaluation.strengths || []).map((item, index) => <li key={index}>{item}</li>)}</ul></div><div><p className="text-xs font-bold text-amber-800">Improve next time</p><ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-5 text-slate-700">{(latestEvaluation.improvements || []).map((item, index) => <li key={index}>{item}</li>)}</ul></div></div>
        </section>}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between"><div><h2 className="font-bold text-slate-900">Your response</h2><p className="mt-1 text-xs text-slate-500">Speak your answer or type it below. You can edit the transcript before submitting.</p></div><span className="text-[10px] font-semibold text-slate-400">{answeredCount} answered</span></div>
          <form onSubmit={submitAnswer} className="mt-4">
            <textarea className="w-full resize-y rounded-xl border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-800 outline-none placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-100" rows={5} value={answer} onChange={(event) => { setAnswer(event.target.value); answerRef.current = event.target.value; }} placeholder={hasQuestion ? 'Speak using the microphone or type your answer here…' : 'No further question is pending.'} maxLength={12000} disabled={!hasQuestion} />
            {interimTranscript && <div className="mt-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs text-blue-800"><span className="font-semibold">Listening:</span> {interimTranscript}</div>}
            {transcript && <p className="mt-2 text-[10px] text-slate-400">Speech transcript captured. You can edit the answer before sending it.</p>}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {listening
                  ? <Button type="button" variant="danger" onClick={stopRecognition}><FiMicOff /> Stop listening</Button>
                  : <Button type="button" variant="secondary" disabled={!hasQuestion || !speechRecognitionSupported || saving} onClick={startListening}><FiMic /> Speak answer</Button>}
                <Select className="min-h-10 py-2 text-xs" value={speechLanguage} onChange={(event) => setSpeechLanguage(event.target.value)} aria-label="Speech language">
                  <option value="en-IN">English (India)</option>
                  <option value="en-US">English (US)</option>
                  <option value="en-GB">English (UK)</option>
                </Select>
              </div>
              <Button type="submit" disabled={!answer.trim() || !hasQuestion || saving || listening}><FiSend />{listening ? 'Stop listening to submit' : saving ? 'Evaluating answer…' : 'Submit answer'}</Button>
            </div>
            {!speechRecognitionSupported && <p className="mt-3 text-[11px] leading-5 text-slate-400">Speech-to-text is unavailable in this browser. Use the text box, or open the site in a recent Chrome or Edge browser. Microphone input requires localhost or HTTPS.</p>}
          </form>
          {savedResponses.length > 0 && <div className="mt-5 space-y-3 border-t border-slate-100 pt-4"><p className="text-xs font-bold text-slate-700">Previous responses</p>{savedResponses.map((item) => <div key={item._id || item.sequence} className="rounded-xl bg-slate-50 p-3"><div className="mb-2 flex items-center justify-between gap-3 text-[10px] font-semibold text-slate-400"><span>Question {item.sequence}</span><span>{item.evaluation?.score != null ? `${item.evaluation.score}/100` : 'Saved'}</span></div><p className="text-xs font-semibold text-slate-700">{item.question}</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{item.answer}</p>{item.transcript && <p className="mt-2 text-[10px] text-slate-400">Speech transcript was included.</p>}</div>)}</div>}
        </section>
      </div>

      <aside className="space-y-5">
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-slate-900">Session controls</h2>
          <p className="mt-1 text-xs text-slate-500">Session status: <span className="font-semibold capitalize">{status}</span></p>
          <div className="mt-5 space-y-2">
            <button onClick={enableCamera} className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"><span className="flex items-center gap-3">{cameraOn ? <FiCameraOff /> : <FiCamera />}{cameraOn ? 'Turn camera off' : 'Turn camera on'}</span><span className={`h-2 w-2 rounded-full ${cameraOn ? 'bg-emerald-500' : 'bg-slate-300'}`} /></button>
            <button onClick={() => { if (listening) stopRecognition(); else startListening(); }} disabled={!hasQuestion || !speechRecognitionSupported || saving} className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"><span className="flex items-center gap-3">{listening ? <FiMicOff /> : <FiMic />}{listening ? 'Stop microphone' : 'Start microphone'}</span><span className={`h-2 w-2 rounded-full ${listening ? 'bg-rose-500 animate-pulse' : 'bg-slate-300'}`} /></button>
            <button onClick={() => { if (voiceOutputEnabled) { setVoiceOutputEnabled(false); stopInterviewerVoice(); } else setVoiceOutputEnabled(true); }} disabled={!speechSynthesisSupported || !hasQuestion} className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"><span className="flex items-center gap-3">{voiceOutputEnabled ? <FiVolumeX /> : <FiVolume2 />}{voiceOutputEnabled ? 'Mute interviewer voice' : 'Enable interviewer voice'}</span><span className={`h-2 w-2 rounded-full ${voiceOutputEnabled ? 'bg-emerald-500' : 'bg-slate-300'}`} /></button>
          </div>
          <div className="mt-5 border-t border-slate-100 pt-4"><Button variant="danger" className="w-full" onClick={endInterview} disabled={ending || status !== 'active'}><FiPhoneOff />{ending ? 'Ending session…' : 'End interview & review'}</Button><p className="mt-2 text-center text-[10px] text-slate-400">Your final feedback report will be generated next.</p></div>
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center gap-2"><FiShield className="text-emerald-600" /><h2 className="text-sm font-bold text-slate-900">Privacy controls</h2></div><p className="mt-3 text-xs leading-5 text-slate-500">Camera video is shown locally and is not uploaded by this app. The app backend receives your text answer and recognized transcript, not raw microphone audio. Browser speech recognition may process audio using a browser-provided service; check your browser's privacy settings. Microphone and camera permissions can be revoked in browser settings.</p></section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center gap-2"><FiInfo className="text-brand-600" /><h2 className="text-sm font-bold text-slate-900">Configured focus</h2></div><div className="mt-4 space-y-2 text-xs"><p className="flex justify-between gap-3"><span className="text-slate-500">Role</span><strong className="text-right text-slate-800">{config?.role || 'Not set'}</strong></p><p className="flex justify-between"><span className="text-slate-500">Difficulty</span><strong className="text-slate-800">{config?.difficulty || '—'}</strong></p><p className="flex justify-between"><span className="text-slate-500">Duration target</span><strong className="text-slate-800">{config?.duration ? `${config.duration} min` : '—'}</strong></p><p className="flex justify-between"><span className="text-slate-500">Question target</span><strong className="text-slate-800">{questionLimit}</strong></p><div className="border-t border-slate-100 pt-3"><p className="mb-2 text-slate-500">Skills</p><div className="flex flex-wrap gap-1.5">{(config?.skills || []).map((skill) => <span key={skill} className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-600">{skill}</span>)}</div></div></div></section>
      </aside>
    </div>}
  </div>;
}
