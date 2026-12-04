export interface User {
  id: number;
  name?: string | null;
  full_name?: string | null;
  email: string;
  phone?: string | null;
  dob?: string | null;
  age?: number | null;
  gender?: string | null;
  height?: number | null;
  weight?: number | null;
  activity_level?: string | null;
  primary_goal?: string | null;
  step_goal?: number | null;
  target_steps?: number | null;
  profile_image?: string | null;
  profile_image_url?: string | null;
  image_url?: string | null;
  avatar_url?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface HealthGoalsBundle {
  user_id?: number;
  primary_goal: string;
  target_steps: number;
  target_sleep_hours: number;
  target_water_ml: number;
  target_weight_kg?: number | null;
  target_calories: number;
  updated_at?: string | null;
}

export interface AppSettingsDto {
  user_id?: number;
  push_notifications: boolean;
  vital_alerts: boolean;
  daily_reminders: boolean;
  metric_units: string;
  dark_mode: boolean;
  data_sync_interval: number;
  ai_insights?: boolean;
  usage_analytics?: boolean;
  ai_insights_enabled?: boolean;
  user_analytics_enabled?: boolean;
  reminder_water_interval?: number;
  reminder_workout_enabled?: boolean;
  reminder_sleep_enabled?: boolean;
  updated_at?: string | null;
}

export interface AuthResponse {
  success: boolean;
  status?: string;
  message: string;
  user?: User | null;
  health_goals?: HealthGoalsBundle | null;
  app_settings?: AppSettingsDto | null;
}

export interface BaseResponse {
  success: boolean;
  status?: string;
  message?: string;
}

export interface VitalsSummaryResponse {
  success: boolean;
  wellness_score: number;
  wellness_status: string;
  summary: {
    heart_rate: {
      bpm: number;
      status: string;
      resting_bpm: number;
      min_bpm: number;
      max_bpm: number;
      trend?: string | null;
      recorded_at: string;
      has_data: boolean;
    };
    blood_pressure: {
      systolic: number;
      diastolic: number;
      text: string;
      badge_color: string;
      status: string;
      trend?: string | null;
      recorded_at: string;
      has_data: boolean;
    };
    spo2: {
      percentage: number;
      status: string;
      trend?: string | null;
      recorded_at: string;
      has_data: boolean;
    };
    bmi: {
      value: number;
      category: string;
      height_cm: number;
      weight_kg: number;
    };
    steps: {
      current: number;
      goal: number;
      distance_km: number;
      calories_kcal: number;
      progress_percent: number;
    };
    hydration: {
      consumed_ml: number;
      target_ml: number;
      glasses: number;
      progress_percent: number;
    };
    sleep: {
      duration_minutes: number;
      duration_formatted: string;
      sleep_score: number;
      quality: string;
      bedtime: string;
      wake_time: string;
    };
  };
}

export interface VitalReadingItem {
  id: number;
  reading_type: string;
  value_numeric?: number | null;
  value_secondary?: number | null;
  value_text?: string | null;
  unit?: string | null;
  status_label?: string | null;
  source: string;
  notes?: string | null;
  recorded_at: string;
}

export interface VitalDetailGuidanceResponse {
  success: boolean;
  has_data: boolean;
  current_display: string;
  current_bpm?: number | null;
  current_spo2?: number | null;
  systolic?: number | null;
  diastolic?: number | null;
  status_title: string;
  tier: string;
  badge_color: string;
  urgency: string;
  recorded_at: string;
  explanation: string;
  recommended_activity: string;
  lifestyle_tip: string;
  recent_logs: Array<{
    id: number;
    value: string;
    status: string;
    date: string;
    urgency: string;
  }>;
}

export interface SleepDetailResponse {
  success: boolean;
  message?: string;
  sleep?: {
    date: string;
    duration_minutes: number;
    duration_formatted: string;
    sleep_score: number;
    quality: string;
    bedtime: string;
    wake_time: string;
    recent_history: Array<{
      date: string;
      duration_minutes: number;
      sleep_score: number;
      quality: string;
      bedtime: string;
      wake_time: string;
    }>;
  } | null;
}

export interface HydrationResponse {
  success: boolean;
  message: string;
  date: string;
  hydration?: {
    consumed_ml: number;
    target_ml: number;
    glass_equivalent: number;
    progress_percent: number;
    reminders_enabled: boolean;
    logs: Array<{
      id: number;
      amount_ml: number;
      logged_at: string;
      time_formatted: string;
    }>;
    weekly_history: Array<{
      day: string;
      date: string;
      consumed_ml: number | null;
      target_ml: number;
      ratio: number | null;
      is_today: boolean;
    }>;
  } | null;
}

export interface ActivitySession {
  id: number;
  session_uuid: string;
  activity_type: string;
  duration_seconds: number;
  duration_formatted?: string;
  target_type?: string;
  target_value?: number;
  distance_km: number;
  calories_burned: number;
  avg_pace: string;
  avg_heart_rate?: number | null;
  steps: number;
  tracking_source?: string;
  start_time: string;
  end_time?: string;
}

export interface ActivitySummaryResponse {
  success: boolean;
  date: string;
  summary?: {
    steps: { current: number; goal: number; progress_percent: number };
    distance_km: number;
    calories_burned_kcal: { current: number; goal: number; progress_percent: number };
    active_minutes: { current: number; goal: number; progress_percent: number };
    sessions_count: number;
  } | null;
}

export interface ExerciseDto {
  id: string;
  db_id?: number;
  name: string;
  targetMuscle: string;
  defaultWeightKg: number;
  defaultReps: number;
  notes?: string;
  isCustom?: boolean;
}

export interface WorkoutSetDto {
  setNumber: number;
  reps: number;
  weightKg: number;
  isCompleted: boolean;
}

export interface WorkoutExerciseDto {
  exercise: ExerciseDto;
  sets: WorkoutSetDto[];
  notes?: string;
}

export interface WorkoutSessionDto {
  id: string;
  name: string;
  split: string;
  dateString: string;
  timestampFormatted: string;
  durationMinutes: number;
  totalVolumeKg: number;
  estimatedCaloriesBurned: number;
  exercises: WorkoutExerciseDto[];
  total_sets?: number;
}

export type FoodCategory = 'VEG' | 'NON_VEG' | 'EGG' | 'VEGAN';
export type MealCategory = 'BREAKFAST' | 'LUNCH' | 'DINNER' | 'SNACKS';

export interface FoodItem {
  id: string;
  db_id?: number;
  name: string;
  category: FoodCategory;
  servingSizeAmount: number;
  servingUnit: string;
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  isCustom?: boolean;
  source?: string;
}

export interface MealEntryDto {
  id: string;
  category: MealCategory;
  quantity: number;
  calculatedCalories: number;
  calculatedProtein: number;
  calculatedCarbs: number;
  calculatedFat: number;
  dateString: string;
  foodItem?: FoodItem | null;
}

export interface NutritionGoalDto {
  age: number;
  weightKg: number;
  heightCm: number;
  activityLevel: string;
  fitnessGoal: string;
  dietaryPreference: string;
  dailyCalorieTarget: number;
  dailyProteinTarget: number;
  dailyCarbsTarget: number;
  dailyFatTarget: number;
}

export interface GymNutritionLogDto {
  id: number;
  meal_type: string;
  food_description: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fats_g: number;
  ai_feedback?: string;
  source?: string;
  created_at?: string;
}

export interface WeeklyNutritionTrendDayDto {
  date: string;
  day_label: string;
  day_short: string;
  date_num: string;
  is_today: boolean;
  calories: number;
  target_calories: number;
  protein_g: number;
  target_protein_g: number;
  carbs_g: number;
  target_carbs_g: number;
  fats_g: number;
  target_fats_g: number;
  meals_count: number;
  status: string;
}

export interface WeeklyNutritionTrendResponse {
  success: boolean;
  start_date: string;
  end_date: string;
  summary: {
    weekly_total_calories: number;
    weekly_avg_calories: number;
    weekly_total_protein: number;
    weekly_avg_protein: number;
    weekly_avg_carbs: number;
    weekly_avg_fats: number;
    days_logged: number;
    days_on_target: number;
    adherence_percentage: number;
    target_calories: number;
    target_protein_g: number;
    target_carbs_g: number;
    target_fats_g: number;
    ai_trend_insight: string;
  };
  days: WeeklyNutritionTrendDayDto[];
}

export interface GymAnalyticsDto {
  selected_date: string;
  selected_date_formatted: string;
  is_today: boolean;
  daily_workouts_count: number;
  daily_splits_trained: string;
  daily_volume_kg: number;
  daily_sets: number;
  daily_duration_mins: number;
  daily_calories_burned: number;
  daily_calories_in: number;
  daily_protein_g: number;
  daily_carbs_g: number;
  daily_fats_g: number;
  daily_net_energy: number;
  current_streak_days: number;
  daily_workouts_list: WorkoutSessionDto[];
  daily_split_breakdown: Array<{
    split_name: string;
    count: number;
    volume_kg: number;
    total_sets: number;
    calories_burned: number;
  }>;
  last_7_days_comparison: Array<{
    date: string;
    day_label: string;
    date_formatted: string;
    workouts_count: number;
    splits_trained: string;
    volume_kg: number;
    calories_burned: number;
    calories_in: number;
    protein_g: number;
    net_calories: number;
    is_selected: boolean;
    is_today: boolean;
  }>;
  weekly_workouts_completed?: number;
  total_weekly_volume_kg?: number;
  avg_session_duration_mins?: number;
  total_weekly_calories_burned?: number;
  split_distribution?: Array<{
    split_name: string;
    count: number;
    volume_kg: number;
    percentage: number;
  }>;
  recent_workouts?: WorkoutSessionDto[];
}

export interface AiChatSessionDto {
  id: number;
  title: string;
  message_count?: number;
  last_message?: string;
  created_at?: string;
  updated_at?: string;
}

export interface AiChatMessageDto {
  id: string;
  sessionId?: number | null;
  sender: 'USER' | 'AI';
  text: string;
  timeText: string;
  modelUsed?: string | null;
}

export interface WeeklyReportDto {
  week_start_date: string;
  week_end_date: string;
  wellness_score: number;
  performance_category: string;
  category_label: string;
  average_duration_minutes: number;
  average_sleep_quality: number;
  logged_sleep_days: number;
  scores?: {
    heart_rate: number;
    blood_pressure: number;
    spo2: number;
    sleep: number;
    hydration: number;
    activity: number;
  } | null;
  summary_text: string;
  sleep_days: Array<{
    date: string;
    day_label: string;
    duration_minutes: number;
    quality_score: number;
    quality_label: string;
  }>;
  vital_performance_breakdown?: {
    overall_wellness_score: number;
    overall_status: string;
    heart_rate?: { value: string; status: string; score: number };
    blood_pressure?: { value: string; status: string; score: number };
    spo2?: { value: string; status: string; score: number };
    sleep?: { value: string; status: string; score: number };
    hydration?: { value: string; status: string; score: number; total_ml?: number; goal_ml?: number };
    activity?: { value: string; status: string; score: number; total_steps?: number; goal_steps?: number };
  } | null;
  executive_summary?: {
    summary: string;
    key_findings: string[];
    recommendations: string[];
  } | null;
  weekly_trends?: {
    heart_rate?: { formatted_value?: string; status?: string; avg_bpm?: number; min_bpm?: number; max_bpm?: number };
    activity?: { formatted_value?: string; status?: string; total_steps?: number; avg_steps?: number; goal_steps?: number; completion_percent?: number };
    sleep?: { formatted_value?: string; status?: string; avg_hours?: number; avg_minutes?: number };
    hydration?: { formatted_value?: string; status?: string; total_ml?: number; avg_ml?: number; goal_ml?: number; completion_percent?: number };
  } | null;
  daily_breakdown?: Array<{
    date: string;
    day_label: string;
    steps_total: number;
    hydration_ml: number;
    sleep_minutes: number;
    sleep_hours: number;
    daily_score: number;
  }>;
}

export interface ReminderItem {
  id: number;
  user_id?: number;
  title: string;
  reminder_type?: string | null;
  time: string;
  frequency: string;
  repeat_days?: string | null;
  sound_vibration: boolean;
  is_enabled: boolean;
  notes?: string | null;
}

export interface NotificationItem {
  id: number;
  title: string;
  description: string;
  icon?: string | null;
  is_read: boolean;
  created_at?: string | null;
  time_ago?: string | null;
}

export interface LoginSessionItem {
  id: number;
  device_name: string;
  device_os?: string | null;
  ip_address?: string | null;
  location?: string | null;
  is_current: boolean;
  last_active?: string | null;
}

export interface HealthPermissionsDto {
  vital_signs: boolean;
  activity: boolean;
  sleep: boolean;
  hydration: boolean;
  write_health_data: boolean;
}

export interface SupportTicketItem {
  id: number;
  subject: string;
  message: string;
  status: string;
  created_at?: string | null;
}

export interface ConnectedDeviceItem {
  id: number;
  device_name: string;
  device_type: string;
  is_connected: boolean;
  battery_level: number;
  last_synced?: string | null;
  last_synced_formatted?: string | null;
}
