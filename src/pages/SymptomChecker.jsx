import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { checkSymptoms, resetSymptomCheck } from '../redux/aiSlice';

const QUICK_PROMPTS = {
  'Run My Health Scan': {
    symptoms: 'I have frequent headaches and dizziness',
    duration: '3 days',
    severity: 'MODERATE',
    additionalInfo: 'Mostly happens in the morning',
  },
  'Ask AI Doctor': {
    symptoms: 'I have a persistent dry cough and mild sore throat',
    duration: '4 days',
    severity: 'MILD',
    additionalInfo: 'Worse at night',
  },
  'Talk now': {
    symptoms: 'I am experiencing chest tightness after climbing stairs',
    duration: '2 days',
    severity: 'SEVERE',
    additionalInfo: 'Shortness of breath during exertion',
  },
};

const renderListOrText = (val) => {
  if (!val) return null;
  if (Array.isArray(val)) {
    return (
      <ul className="space-y-1.5">
        {val.map((item, idx) => (
          <li key={idx} className="text-xs sm:text-sm text-gray-600 flex items-start gap-2">
            <span className="text-blue-600 font-bold mt-0.5">•</span>
            <span>{typeof item === 'object' ? JSON.stringify(item) : String(item)}</span>
          </li>
        ))}
      </ul>
    );
  }
  return <p className="text-xs sm:text-sm text-gray-600 leading-relaxed whitespace-pre-line">{String(val)}</p>;
};

const SymptomChecker = () => {
  const dispatch = useDispatch();
  const { loading, error, result } = useSelector((state) => state.ai);

  // API Input Fields: symptoms, duration, severity, additionalInfo
  const [symptoms, setSymptoms] = useState('');
  const [duration, setDuration] = useState('');
  const [severity, setSeverity] = useState('MODERATE');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [submittedPayload, setSubmittedPayload] = useState(null);

  // Left card states ("Your Health Chat")
  const [chatOpen, setChatOpen] = useState(true);
  const [symptomsOpen, setSymptomsOpen] = useState(false);
  const [followUpOpen, setFollowUpOpen] = useState(true);
  const [activeMiniTab, setActiveMiniTab] = useState('current'); // 'current' | 'new'
  const [bpSystolic, setBpSystolic] = useState('120');
  const [bpDiastolic, setBpDiastolic] = useState('80');

  // Right accordion state ("How The Health AI Chat Helps You")
  const [openHelpIndex, setOpenHelpIndex] = useState(0);
  const [isBreathing, setIsBreathing] = useState(false);

  const isAnalyzing = loading || isBreathing;

  const handleAnalyze = (customPayload) => {
    const payload = customPayload || {
      symptoms: symptoms.trim(),
      duration: duration.trim() || '1 day',
      severity: severity || 'MODERATE',
      additionalInfo: additionalInfo.trim(),
    };
    if (!payload.symptoms) return;

    setSubmittedPayload(payload);
    setSymptomsOpen(true);
    setIsBreathing(true);
    setTimeout(() => {
      setIsBreathing(false);
    }, 1500);
    dispatch(checkSymptoms(payload));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleAnalyze();
  };

  const handleQuickAction = (label) => {
    const preset = QUICK_PROMPTS[label];
    if (!preset) return;
    setSymptoms(preset.symptoms);
    setDuration(preset.duration);
    setSeverity(preset.severity);
    setAdditionalInfo(preset.additionalInfo);
    handleAnalyze(preset);
  };

  const handleReset = () => {
    setSymptoms('');
    setDuration('');
    setSeverity('MODERATE');
    setAdditionalInfo('');
    setSubmittedPayload(null);
    dispatch(resetSymptomCheck());
  };

  const bpCategory = () => {
    const sys = Number(bpSystolic);
    const dia = Number(bpDiastolic);
    if (!sys || !dia) return 'Enter values';
    if (sys < 120 && dia < 80) return 'Normal';
    if (sys < 130 && dia < 80) return 'Elevated';
    if (sys >= 130 || dia >= 80) return 'High — Consult Doctor';
    return 'Normal';
  };

  const helpItems = [
    {
      title: 'Guided Symptom Check',
      badge: 'New',
      description:
        "Answer simple, step-by-step questions about how you're feeling. The AI adapts based on your responses to better understand your symptoms.",
    },
    {
      title: 'Smart Specialist Matching',
      badge: null,
      description:
        'Based on your symptoms, get matched with the right medical speciality and connect directly to verified doctors available on MediSlot.',
    },
    {
      title: 'Clear Next-Step Guidance',
      badge: null,
      description:
        'Understand whether home care, a scheduled clinic consultation, or prompt medical attention is the safest next step.',
    },
  ];

  // Extract structured fields from dynamic API response
  const isObjectResult = result && typeof result === 'object' && !Array.isArray(result);
  const speciality =
    isObjectResult &&
    (result.recommendedSpeciality ||
      result.recommendedSpecialty ||
      result.speciality ||
      result.specialty ||
      result.suggestedSpecialist);
  const urgency =
    isObjectResult &&
    (result.urgency || result.urgencyLevel || result.riskLevel || result.severity);
  const summaryText =
    isObjectResult &&
    (result.analysis ||
      result.assessment ||
      result.summary ||
      result.response ||
      result.message ||
      result.advice ||
      result.recommendation);
  const possibleCauses =
    isObjectResult &&
    (result.possibleCauses || result.possibleConditions || result.causes || result.conditions);
  const nextSteps =
    isObjectResult &&
    (result.nextSteps || result.recommendations || result.precautions || result.steps);
  const disclaimer = isObjectResult && result.disclaimer;

  const knownKeys = new Set([
    'recommendedSpeciality',
    'recommendedSpecialty',
    'speciality',
    'specialty',
    'suggestedSpecialist',
    'urgency',
    'urgencyLevel',
    'riskLevel',
    'severity',
    'analysis',
    'assessment',
    'summary',
    'response',
    'message',
    'advice',
    'recommendation',
    'possibleCauses',
    'possibleConditions',
    'causes',
    'conditions',
    'nextSteps',
    'recommendations',
    'precautions',
    'steps',
    'disclaimer',
  ]);

  const extraEntries = isObjectResult
    ? Object.entries(result).filter(([k, v]) => !knownKeys.has(k) && v !== null && v !== '')
    : [];

  return (
    <div className="min-h-screen bg-slate-50 text-gray-800">
      {/* =====================================================================
          HERO SECTION WITH SKY-BLUE TO WHITE GRADIENT
      ===================================================================== */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-600 via-blue-400/75 to-slate-50 pt-10 pb-16 px-4 sm:px-6">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,_rgba(255,255,255,0.22),_transparent_70%)]" />

        <div className="relative z-10 max-w-4xl mx-auto text-center">
          {/* Hero Heading */}
          <h1 className="font-serif text-3xl sm:text-5xl md:text-[54px] font-normal text-white tracking-tight leading-[1.12] drop-shadow-xs">
            Understand Your Symptoms.
            <br />
            Know What to Do Next.
          </h1>

          {/* Hero Subheading */}
          <p className="mt-4 text-xs sm:text-sm md:text-base text-white/95 max-w-xl mx-auto leading-relaxed font-normal">
            Chat with an AI health assistant that helps you assess symptoms, understand possible
            causes, and decide when to seek medical care — clearly and responsibly
          </p>

          {/* Central Symptom Input Card mapped to /api/ai/symptom-check */}
          <div className="relative mt-8 max-w-2xl mx-auto">
            {/* Framer Motion Breathing Aura */}
            <AnimatePresence>
              {isAnalyzing && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{
                    opacity: [0.4, 0.9, 0.4],
                    scale: [0.98, 1.03, 0.98],
                  }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{
                    duration: 1.8,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="pointer-events-none absolute -inset-1.5 rounded-3xl bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 blur-lg"
                />
              )}
            </AnimatePresence>

            <motion.form
              onSubmit={handleSubmit}
              animate={
                isAnalyzing
                  ? {
                      scale: [1, 1.012, 1],
                    }
                  : { scale: 1 }
              }
              transition={{
                duration: 1.8,
                repeat: isAnalyzing ? Infinity : 0,
                ease: 'easeInOut',
              }}
              className={`relative bg-white/95 backdrop-blur-md rounded-2xl sm:rounded-3xl shadow-2xl shadow-blue-900/15 border p-4 sm:p-5 text-left transition-colors ${
                isAnalyzing ? 'border-cyan-400' : 'border-white'
              }`}
            >
              {/* Symptoms Textarea */}
              <div className="relative">
                <textarea
                  rows={3}
                  required
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  placeholder="Describe your symptoms (e.g. I have frequent headaches and dizziness)..."
                  className="w-full pr-12 text-sm text-gray-800 placeholder-gray-400 bg-transparent resize-none focus:outline-none leading-relaxed"
                />
                <button
                  type="submit"
                  disabled={isAnalyzing}
                  aria-label="Submit symptoms"
                  className="absolute bottom-1 right-1 w-9 h-9 rounded-full bg-slate-900 hover:bg-blue-900 text-white flex items-center justify-center shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isAnalyzing ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2.2}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  )}
                </button>
              </div>

              {/* Structured API Fields: duration, severity, additionalInfo */}
              <div className="mt-3 pt-3 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-gray-500 mb-1">
                    Duration
                  </label>
                  <input
                    type="text"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="e.g. 3 days"
                    className="w-full px-3 py-1.5 rounded-xl border border-gray-200 bg-gray-50/70 text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:bg-white transition"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-gray-500 mb-1">
                    Severity
                  </label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-gray-200 bg-gray-50/70 text-xs text-gray-800 focus:outline-none focus:border-blue-500 focus:bg-white transition cursor-pointer"
                  >
                    <option value="MILD">MILD</option>
                    <option value="MODERATE">MODERATE</option>
                    <option value="SEVERE">SEVERE</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-gray-500 mb-1">
                    Additional Info
                  </label>
                  <input
                    type="text"
                    value={additionalInfo}
                    onChange={(e) => setAdditionalInfo(e.target.value)}
                    placeholder="e.g. Mostly in morning"
                    className="w-full px-3 py-1.5 rounded-xl border border-gray-200 bg-gray-50/70 text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:bg-white transition"
                  />
                </div>
              </div>

              {/* Reset / New Concern Button + Breathing Indicator */}
              <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={handleReset}
                  title="Clear / New concern"
                  className="w-7 h-7 rounded-full border border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-600 flex items-center justify-center text-sm font-semibold transition cursor-pointer"
                >
                  +
                </button>

                {isAnalyzing && (
                  <motion.div
                    animate={{ opacity: [0.6, 1, 0.6] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-blue-700 bg-blue-50 px-3.5 py-1 rounded-full border border-blue-200"
                  >
                    <motion.span
                      animate={{ scale: [0.8, 1.3, 0.8] }}
                      transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                      className="w-2 h-2 rounded-full bg-cyan-500"
                    />
                    <span>Analyzing symptoms...</span>
                  </motion.div>
                )}
              </div>
            </motion.form>
          </div>

          {/* AI Breathing Orb & Loading Card */}
          <AnimatePresence>
            {isAnalyzing && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="mt-6 max-w-2xl mx-auto bg-white/95 backdrop-blur-md rounded-2xl shadow-lg border border-blue-100 p-6 text-center space-y-4"
              >
                <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
                  <motion.div
                    animate={{
                      scale: [0.9, 1.45, 0.9],
                      opacity: [0.25, 0.65, 0.25],
                    }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute inset-0 rounded-full bg-gradient-to-tr from-cyan-400 to-blue-600 blur-xs"
                  />
                  <motion.div
                    animate={{
                      scale: [0.95, 1.12, 0.95],
                    }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                    className="relative w-11 h-11 rounded-full bg-gradient-to-r from-slate-900 via-blue-900 to-cyan-600 text-white flex items-center justify-center shadow-md text-lg"
                  >
                    ✦
                  </motion.div>
                </div>

                <motion.p
                  animate={{ opacity: [0.55, 1, 0.55] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                  className="text-sm font-semibold text-slate-800"
                >
                  AI is thinking & analyzing your symptoms...
                </motion.p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error State */}
          {error && !isAnalyzing && (
            <div className="mt-6 max-w-2xl mx-auto bg-rose-50 border border-rose-200 rounded-2xl p-4 text-left flex items-center justify-between gap-3">
              <p className="text-xs sm:text-sm font-medium text-rose-800">✕ {error}</p>
              <button
                type="button"
                onClick={() => handleAnalyze()}
                className="px-3.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {/* Live API Response Output Card */}
          {result && !isAnalyzing && (
            <div className="mt-6 max-w-2xl mx-auto bg-white rounded-2xl shadow-lg border border-blue-100 p-5 sm:p-6 text-left space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
                    AI Symptom Assessment
                  </p>
                  {speciality && (
                    <h3 className="text-base font-bold text-gray-900 mt-0.5">
                      Recommended Speciality: <span className="text-blue-700">{speciality}</span>
                    </h3>
                  )}
                </div>
                {urgency && (
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-200 self-start sm:self-auto">
                    {urgency}
                  </span>
                )}
              </div>

              {typeof result === 'string' && (
                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">{result}</p>
              )}

              {summaryText && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                    Assessment
                  </p>
                  {renderListOrText(summaryText)}
                </div>
              )}

              {possibleCauses && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
                    Possible Causes
                  </p>
                  {renderListOrText(possibleCauses)}
                </div>
              )}

              {nextSteps && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
                    Recommended Next Steps
                  </p>
                  {renderListOrText(nextSteps)}
                </div>
              )}

              {extraEntries.length > 0 && (
                <div className="space-y-2.5 pt-1">
                  {extraEntries.map(([key, value]) => (
                    <div key={key}>
                      <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </p>
                      {renderListOrText(value)}
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-gray-100">
                <span className="text-[11px] text-gray-400">
                  {disclaimer || 'Informational guidance only — not a substitute for professional medical diagnosis.'}
                </span>
                <Link
                  to="/doctors"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 text-white text-xs font-semibold hover:opacity-95 transition"
                >
                  {speciality ? `Find ${speciality} →` : 'Find Doctors →'}
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* =====================================================================
          POWERED BY POPULAR AI MODEL STRIP
      ===================================================================== */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 pt-4 pb-14 text-center">
        <h2 className="font-serif text-lg sm:text-xl font-medium text-gray-900 mb-7">
          Powered by popular ai model
        </h2>

        {/* Row 1 Icons */}
        <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-9 text-gray-500">
          <svg className="w-6 h-6 hover:text-slate-800 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4" />
          </svg>
          <svg className="w-6 h-6 hover:text-slate-800 transition-colors" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
          </svg>
          <svg className="w-6 h-6 hover:text-slate-800 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
          </svg>
          <svg className="w-6 h-6 hover:text-slate-800 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M3 12c2.5-4 5-4 7.5 0s5 4 7.5 0 3-4 3-4" />
            <circle cx="12" cy="12" r="9" />
          </svg>
          <span className="font-serif font-bold text-lg tracking-tighter hover:text-slate-800 transition-colors">xI</span>
          <svg className="w-6 h-6 hover:text-slate-800 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <polygon points="12 2 20 7 20 17 12 22 4 17 4 7" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          <span className="font-mono font-extrabold text-lg hover:text-slate-800 transition-colors">M</span>
          <span className="font-sans font-extrabold text-lg tracking-tight hover:text-slate-800 transition-colors">S.</span>
          <svg className="w-6 h-6 hover:text-slate-800 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
            <circle cx="12" cy="8" r="3" />
            <circle cx="8.5" cy="14" r="3" />
            <circle cx="15.5" cy="14" r="3" />
          </svg>
        </div>

        {/* Row 2 Icons */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-7 sm:gap-10 text-gray-500">
          <svg className="w-5 h-5 hover:text-slate-800 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M12 3v6m0 0l4-4m-4 4L8 5M4 15h16M7 19h10" />
          </svg>
          <svg className="w-5 h-5 hover:text-slate-800 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="4" y="4" width="16" height="16" rx="3" />
            <path d="M9 16V8l6 8V8" />
          </svg>
          <svg className="w-5 h-5 hover:text-slate-800 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="12" cy="12" r="5" />
            <path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
          </svg>
          <svg className="w-5 h-5 hover:text-slate-800 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="4" y="4" width="16" height="16" rx="2" />
            <path d="M9 9h6v6H9z" />
          </svg>
          <svg className="w-5 h-5 hover:text-slate-800 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
          </svg>
        </div>
      </section>

      {/* =====================================================================
          BOTTOM SECTION: HOW THE HEALTH AI CHAT HELPS YOU
      ===================================================================== */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-20">
        <div>
          <h2 className="font-serif text-2xl sm:text-3xl font-normal text-gray-900 tracking-tight">
            How The Health AI Chat Helps You
          </h2>
            <p className="mt-2 text-xs sm:text-sm text-gray-500 leading-relaxed max-w-xl">
              Get clear, structured health guidance through simple conversations — designed to
              support, not replace, medical care.
            </p>

            <div className="mt-6 space-y-3">
              {helpItems.map((item, idx) => {
                const isOpen = openHelpIndex === idx;
                return (
                  <div
                    key={item.title}
                    className="bg-white rounded-2xl border border-gray-200/80 shadow-xs overflow-hidden transition-all"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenHelpIndex(isOpen ? -1 : idx)}
                      className="w-full px-5 py-4 flex items-center justify-between text-left cursor-pointer hover:bg-slate-50/70 transition"
                    >
                      <div className="flex items-center gap-2.5">
                        <h3 className="font-serif text-base sm:text-lg font-medium text-gray-900">
                          {item.title}
                        </h3>
                        {item.badge && (
                          <span className="px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-semibold">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className={`h-4 w-4 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    {isOpen && (
                      <div className="px-5 pb-5 text-xs sm:text-sm text-gray-500 leading-relaxed">
                        {item.description}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
        </div>
      </section>
    </div>
  );
};

export default SymptomChecker;
