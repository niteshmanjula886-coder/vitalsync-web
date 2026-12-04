import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { profileApi } from '../../services/endpoints';
import { extractApiError, resolveBackendAssetUrl } from '../../services/apiClient';
import { getDisplayName, getUserInitials } from '../../utils/healthEvaluators';
import { PageHeader, SurfaceCard } from '../../components/common/Cards';

export function PersonalInfoPage() {
  const { user, refreshUserBundle } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [dob, setDob] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Male');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setFullName(getDisplayName(user));
    setPhone(user.phone || '');
    setDob(user.dob || '');
    setAge(user.age ? String(user.age) : '');
    setGender(user.gender || 'Male');
    setHeight(user.height ? String(user.height) : '');
    setWeight(user.weight ? String(user.weight) : '');
  }, [user]);

  const avatarUrl = resolveBackendAssetUrl(user?.avatar_url || user?.image_url || user?.profile_image_url);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email) return;
    setSaving(true);
    setMsg(null);
    try {
      await profileApi.updateProfile({
        user_id: user.id,
        email: user.email,
        name: fullName.trim(),
        full_name: fullName.trim(),
        phone: phone.trim() || undefined,
        dob: dob.trim() || undefined,
        age: age ? Number(age) : undefined,
        gender,
        height: height ? Number(height) : undefined,
        weight: weight ? Number(weight) : undefined,
      });
      await refreshUserBundle();
      setMsg('Personal information updated.');
    } catch (err) {
      setMsg(extractApiError(err, 'Failed to update profile'));
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user?.email) return;
    setMsg(null);
    try {
      await profileApi.uploadAvatar({ user_id: user.id, email: user.email }, file);
      await refreshUserBundle();
      setMsg('Avatar image updated.');
    } catch (err) {
      setMsg(extractApiError(err, 'Failed to upload avatar'));
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader title="Personal Information" subtitle="Update profile biometrics and photo" backTo={() => navigate('/profile')} />

      <SurfaceCard className="flex items-center gap-4">
        {avatarUrl ? (
          <img src={avatarUrl} alt={fullName} className="w-16 h-16 rounded-full object-cover border border-[var(--vs-border)]" />
        ) : (
          <div className="w-16 h-16 rounded-full bg-[var(--vs-primary)] text-white flex items-center justify-center font-bold text-lg">
            {getUserInitials(user)}
          </div>
        )}
        <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-surface-alt)] text-xs font-semibold cursor-pointer hover:bg-[var(--vs-mint)]">
          <Upload className="w-4 h-4" /> Upload Photo
          <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
        </label>
      </SurfaceCard>

      <SurfaceCard>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Full Name</label>
              <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm" required />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Phone</label>
              <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Date of Birth</label>
              <input type="text" value={dob} onChange={(e) => setDob(e.target.value)} placeholder="YYYY-MM-DD" className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Age</label>
              <input type="number" value={age} onChange={(e) => setAge(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Height (cm)</label>
              <input type="number" step="0.1" value={height} onChange={(e) => setHeight(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Weight (kg)</label>
              <input type="number" step="0.1" value={weight} onChange={(e) => setWeight(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Gender</label>
            <select value={gender} onChange={(e) => setGender(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm">
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Non-Binary">Non-Binary</option>
              <option value="Not Specified">Prefer Not to Say</option>
            </select>
          </div>

          {msg && <p className="text-xs font-semibold text-[var(--vs-primary)]">{msg}</p>}

          <button type="submit" disabled={saving} className="w-full py-3 rounded-xl bg-[var(--vs-primary)] text-white text-sm font-semibold disabled:opacity-60">
            {saving ? 'Saving Changes...' : 'Save Changes'}
          </button>
        </form>
      </SurfaceCard>
    </div>
  );
}
