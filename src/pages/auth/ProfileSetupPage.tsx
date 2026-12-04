import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { profileApi } from '../../services/endpoints';
import { extractApiError } from '../../services/apiClient';
import { getDisplayName } from '../../utils/healthEvaluators';

const GENDERS = ['Male', 'Female', 'Non-Binary', 'Prefer Not to Say'];
const ACTIVITY_LEVELS = ['Sedentary', 'Lightly Active', 'Moderately Active', 'Very Active'];
const GOALS = ['Improve Fitness', 'Weight Loss', 'Build Muscle', 'Better Sleep', 'Stress Reduction'];

export function ProfileSetupPage() {
  const { user, refreshUserBundle } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(getDisplayName(user));
  const [age, setAge] = useState(user?.age ? String(user.age) : '26');
  const [height, setHeight] = useState(user?.height ? String(user.height) : '172');
  const [weight, setWeight] = useState(user?.weight ? String(user.weight) : '70');
  const [gender, setGender] = useState(user?.gender || 'Male');
  const [activityLevel, setActivityLevel] = useState(user?.activity_level || 'Moderately Active');
  const [primaryGoal, setPrimaryGoal] = useState(user?.primary_goal || 'Improve Fitness');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email) return;
    setSaving(true);
    setError(null);
    try {
      await profileApi.updateProfile({
        user_id: user.id,
        email: user.email,
        name: fullName.trim(),
        full_name: fullName.trim(),
        age: Number(age) || undefined,
        height: Number(height) || undefined,
        weight: Number(weight) || undefined,
        gender,
        activity_level: activityLevel,
        primary_goal: primaryGoal,
      });
      await profileApi.saveHealthGoals({
        user_id: user.id,
        email: user.email,
        primary_goal: primaryGoal,
      });
      await refreshUserBundle();
      navigate('/welcome', { replace: true });
    } catch (err) {
      setError(extractApiError(err, 'Failed to save profile details'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--vs-bg)] p-6">
      <div className="w-full max-w-xl rounded-3xl border border-[var(--vs-border)] bg-[var(--vs-surface)] p-8 shadow-xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Complete Your Profile</h1>
          <p className="text-sm text-[var(--vs-text-muted)] mt-1">
            Personalize your baseline biometrics and wellness targets
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Age</label>
              <input
                type="number"
                min={10}
                max={120}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Height (cm)</label>
              <input
                type="number"
                step="0.1"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1.5">Gender</label>
            <div className="flex flex-wrap gap-2">
              {GENDERS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGender(g)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border ${
                    gender === g
                      ? 'bg-[var(--vs-primary)] text-white border-[var(--vs-primary)]'
                      : 'border-[var(--vs-border)] bg-[var(--vs-bg)]'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1.5">Activity Level</label>
            <div className="grid grid-cols-2 gap-2">
              {ACTIVITY_LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setActivityLevel(lvl)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border text-left ${
                    activityLevel === lvl
                      ? 'bg-[var(--vs-primary)] text-white border-[var(--vs-primary)]'
                      : 'border-[var(--vs-border)] bg-[var(--vs-bg)]'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1.5">Primary Goal</label>
            <div className="flex flex-wrap gap-2">
              {GOALS.map((goal) => (
                <button
                  key={goal}
                  type="button"
                  onClick={() => setPrimaryGoal(goal)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border ${
                    primaryGoal === goal
                      ? 'bg-[var(--vs-primary)] text-white border-[var(--vs-primary)]'
                      : 'border-[var(--vs-border)] bg-[var(--vs-bg)]'
                  }`}
                >
                  {goal}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="text-xs font-medium text-rose-500">{error}</p>}

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3.5 rounded-2xl bg-[var(--vs-primary)] text-white font-semibold text-sm hover:opacity-95 disabled:opacity-60"
          >
            {saving ? 'Saving Profile...' : 'Save & Continue'}
          </button>
        </form>
      </div>
    </div>
  );
}
