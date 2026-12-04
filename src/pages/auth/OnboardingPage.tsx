import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, HeartPulse, Sparkles, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const SLIDES = [
  {
    title: 'Continuous Clinical Vitals',
    desc: 'Track Heart Rate, SpO2, Blood Pressure, BMI, Sleep, and Hydration with instant AHA-grade clinical guidance.',
    icon: HeartPulse,
  },
  {
    title: 'GPS Activity, Gym Splits & IFCT Nutrition',
    desc: 'Log live OpenStreetMap walks/runs/cycles, structured gym sets & volume, and Indian IFCT + USDA macro-scaled meals.',
    icon: Activity,
  },
  {
    title: 'Personal AI Wellness Companion',
    desc: 'Receive live telemetry insights, 7-day weighted wellness scores, and personalized coaching tailored to your metrics.',
    icon: Sparkles,
  },
];

export function OnboardingPage() {
  const [step, setStep] = useState(0);
  const { completeOnboarding } = useAuth();
  const navigate = useNavigate();

  const current = SLIDES[step];
  const Icon = current.icon;

  const finish = () => {
    completeOnboarding();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--vs-bg)] p-6">
      <div className="w-full max-w-md rounded-3xl border border-[var(--vs-border)] bg-[var(--vs-surface)] p-8 shadow-xl space-y-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[var(--vs-primary)] text-white flex items-center justify-center font-extrabold text-sm">
              VS
            </div>
            <span className="font-bold text-lg">VitalSync</span>
          </div>
          <button
            type="button"
            onClick={finish}
            className="text-xs font-semibold text-[var(--vs-text-muted)] hover:text-[var(--vs-text)]"
          >
            Skip
          </button>
        </div>

        <div className="py-4 text-center space-y-5">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-[var(--vs-mint)] text-[var(--vs-primary)] flex items-center justify-center">
            <Icon className="w-10 h-10" />
          </div>
          <h1 className="text-2xl font-bold">{current.title}</h1>
          <p className="text-sm leading-relaxed text-[var(--vs-text-muted)]">{current.desc}</p>
        </div>

        <div className="flex justify-center gap-2">
          {SLIDES.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setStep(idx)}
              className={`h-2 rounded-full transition-all ${
                idx === step ? 'w-8 bg-[var(--vs-primary)]' : 'w-2 bg-[var(--vs-border)]'
              }`}
              aria-label={`Slide ${idx + 1}`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => (step < SLIDES.length - 1 ? setStep(step + 1) : finish())}
          className="w-full py-3.5 rounded-2xl bg-[var(--vs-primary)] text-white font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-95"
        >
          <span>{step < SLIDES.length - 1 ? 'Continue' : 'Get Started'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
