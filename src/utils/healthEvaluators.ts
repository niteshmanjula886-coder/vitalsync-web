import type { User } from '../types/api';

export interface BpEvaluation {
  statusTitle: string;
  urgency: 'NORMAL' | 'NEEDS_IMPROVEMENT' | 'MEDICAL_ATTENTION';
  tier: string;
  badgeColor: string;
}

export function evaluateBloodPressure(systolic?: number | null, diastolic?: number | null): BpEvaluation {
  if (!systolic || !diastolic || systolic <= 0 || diastolic <= 0) {
    return { statusTitle: 'No Data', urgency: 'NORMAL', tier: 'Optimal', badgeColor: '#9E9E9E' };
  }
  if (systolic < 90 || diastolic < 60) {
    return {
      statusTitle: 'Low Blood Pressure (Hypotension)',
      urgency: systolic < 80 || diastolic < 50 ? 'MEDICAL_ATTENTION' : 'NEEDS_IMPROVEMENT',
      tier: 'Alert',
      badgeColor: '#E53935',
    };
  }
  if (systolic >= 180 || diastolic >= 120) {
    return { statusTitle: 'Hypertensive Crisis', urgency: 'MEDICAL_ATTENTION', tier: 'Alert', badgeColor: '#D32F2F' };
  }
  if (systolic >= 140 || diastolic >= 90) {
    return {
      statusTitle: 'Stage 2 Hypertension',
      urgency: 'NEEDS_IMPROVEMENT',
      tier: 'Needs Attention',
      badgeColor: '#F57C00',
    };
  }
  if ((systolic >= 130 && systolic <= 139) || (diastolic >= 80 && diastolic <= 89)) {
    return {
      statusTitle: 'Stage 1 Hypertension',
      urgency: 'NEEDS_IMPROVEMENT',
      tier: 'Needs Attention',
      badgeColor: '#FFA000',
    };
  }
  if (systolic >= 120 && systolic <= 129 && diastolic < 80) {
    return {
      statusTitle: 'Elevated Blood Pressure',
      urgency: 'NORMAL',
      tier: 'Needs Attention',
      badgeColor: '#FFB300',
    };
  }
  return { statusTitle: 'Optimal Blood Pressure', urgency: 'NORMAL', tier: 'Optimal', badgeColor: '#43A047' };
}

export function evaluateSleepMeta(durationMinutes: number): {
  label: string;
  score: number;
  status: 'none' | 'critical' | 'warning' | 'optimal';
} {
  if (!durationMinutes || durationMinutes <= 0) {
    return { label: 'No record', score: 0, status: 'none' };
  }
  const hrs = durationMinutes / 60;
  if (hrs < 6) {
    return { label: 'Poor', score: Math.max(40, Math.min(55, Math.round(40 + (hrs / 6) * 15))), status: 'critical' };
  }
  if (hrs < 7) {
    return { label: 'Fair', score: Math.max(60, Math.min(74, Math.round(60 + (hrs - 6) * 14))), status: 'warning' };
  }
  if (hrs <= 8.5) {
    return { label: 'Optimal', score: Math.max(75, Math.min(90, Math.round(75 + ((hrs - 7) / 1.5) * 15))), status: 'optimal' };
  }
  return {
    label: 'Excellent',
    score: Math.max(90, Math.min(100, Math.round(90 + Math.min(1, (hrs - 8.5) / 1.5) * 10))),
    status: 'optimal',
  };
}

export function formatMinutes(totalMinutes: number): string {
  if (!totalMinutes || totalMinutes <= 0) return '--';
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export function calculateBmi(heightCm?: number | null, weightKg?: number | null): {
  bmi: number;
  category: string;
  healthyMinKg: number;
  healthyMaxKg: number;
} {
  if (!heightCm || !weightKg || heightCm <= 0 || weightKg <= 0) {
    return { bmi: 0, category: 'Not set', healthyMinKg: 0, healthyMaxKg: 0 };
  }
  const heightM = heightCm / 100;
  const bmi = Math.round((weightKg / (heightM * heightM)) * 10) / 10;
  const healthyMinKg = Math.round(18.5 * heightM * heightM * 10) / 10;
  const healthyMaxKg = Math.round(24.9 * heightM * heightM * 10) / 10;
  let category = 'Normal Weight';
  if (bmi < 18.5) category = 'Underweight';
  else if (bmi < 25) category = 'Normal Weight';
  else if (bmi < 30) category = 'Overweight';
  else category = 'Obese';
  return { bmi, category, healthyMinKg, healthyMaxKg };
}

export function getDisplayName(user?: User | null): string {
  if (!user) return 'Member';
  const full = user.full_name?.trim();
  if (full) return full;
  const name = user.name?.trim();
  if (name) return name;
  return user.email.split('@')[0] || 'Member';
}

export function getUserInitials(user?: User | null): string {
  const display = getDisplayName(user);
  const parts = display.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return display.slice(0, 2).toUpperCase() || 'VS';
}
