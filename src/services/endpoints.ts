import { apiClient, getTodayDateStr } from './apiClient';
import type {
  ActivitySession,
  ActivitySummaryResponse,
  AiChatMessageDto,
  AiChatSessionDto,
  AppSettingsDto,
  AuthResponse,
  BaseResponse,
  ConnectedDeviceItem,
  ExerciseDto,
  FoodItem,
  GymAnalyticsDto,
  GymNutritionLogDto,
  HealthGoalsBundle,
  HealthPermissionsDto,
  HydrationResponse,
  LoginSessionItem,
  MealEntryDto,
  NotificationItem,
  NutritionGoalDto,
  ReminderItem,
  SleepDetailResponse,
  SupportTicketItem,
  User,
  VitalDetailGuidanceResponse,
  VitalReadingItem,
  VitalsSummaryResponse,
  WeeklyNutritionTrendResponse,
  WeeklyReportDto,
  WorkoutSessionDto,
} from '../types/api';

export interface UserIdentity {
  user_id?: number;
  email: string;
}

export const authApi = {
  checkConnection: () =>
    apiClient.get<{ success: boolean; status: string; message: string; timestamp?: string }>('/check_connection.php'),

  login: (payload: { email: string; password: string; device_name?: string }) =>
    apiClient.post<AuthResponse>('/auth/login.php', {
      ...payload,
      device_name: payload.device_name || navigator.userAgent.slice(0, 90),
    }),

  signUp: (payload: {
    name: string;
    email: string;
    password: string;
    confirm_password: string;
    age?: number;
    gender?: string;
    height?: number;
    weight?: number;
    activity_level?: string;
    primary_goal?: string;
  }) => apiClient.post<AuthResponse>('/auth/signup.php', payload),

  resetPassword: (payload: { email: string; new_password: string; confirm_password: string }) =>
    apiClient.post<BaseResponse>('/auth/reset_password.php', payload),

  changePassword: (payload: {
    email: string;
    current_password: string;
    new_password: string;
    confirm_password: string;
  }) => apiClient.post<BaseResponse>('/auth/change_password.php', payload),
};

export const profileApi = {
  getProfile: (id: UserIdentity) =>
    apiClient.get<{ success: boolean; profile?: User; message?: string }>('/auth/profile.php', { params: id }),

  updateProfile: (payload: Partial<User> & { user_id?: number; email: string; clear_profile_image?: boolean }) =>
    apiClient.post<{ success: boolean; profile?: User; message?: string }>('/auth/profile.php', payload),

  uploadAvatar: (id: UserIdentity, file: File) => {
    const fd = new FormData();
    if (id.user_id) fd.append('user_id', String(id.user_id));
    fd.append('email', id.email);
    fd.append('profile_image', file);
    return apiClient.post<{
      success: boolean;
      message?: string;
      profile_image?: string;
      image_url?: string;
    }>('/profile/upload_avatar.php', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  getHealthGoals: (id: UserIdentity) =>
    apiClient.get<{
      success: boolean;
      selected_goal?: string;
      primary_goal?: string;
      step_goal?: number;
      goals?: HealthGoalsBundle;
      available_goals?: Array<{ id: string; title: string; badge: string; description: string; icon_type: string }>;
    }>('/auth/health_goals.php', { params: id }),

  saveHealthGoals: (
    payload: UserIdentity & {
      goal_id?: string;
      goal_title?: string;
      primary_goal?: string;
      step_goal?: number;
      target_steps?: number;
      target_sleep_hours?: number;
      target_water_ml?: number;
      target_calories?: number;
      target_weight_kg?: number | null;
    }
  ) => apiClient.post<BaseResponse>('/api/user/update_health_goals.php', payload),

  getAppSettings: (id: UserIdentity) =>
    apiClient.get<{ success: boolean; settings?: AppSettingsDto }>('/settings/app_settings.php', { params: id }),

  updateAppSettings: (payload: UserIdentity & Partial<AppSettingsDto>) =>
    apiClient.post<{ success: boolean; settings?: AppSettingsDto; message?: string }>('/settings/app_settings.php', payload),

  getPermissions: (id: UserIdentity) =>
    apiClient.get<{ success: boolean; permissions?: HealthPermissionsDto }>('/settings/permissions.php', { params: id }),

  updatePermissions: (payload: UserIdentity & Partial<HealthPermissionsDto>) =>
    apiClient.post<{ success: boolean; permissions?: HealthPermissionsDto; message?: string }>(
      '/settings/permissions.php',
      payload
    ),

  getReminders: (id: UserIdentity) =>
    apiClient.get<{ success: boolean; count: number; reminders: ReminderItem[] }>('/auth/reminders.php', { params: id }),

  addReminder: (
    payload: UserIdentity & {
      title: string;
      reminder_type?: string;
      time: string;
      frequency: string;
      repeat_days?: string;
      sound_vibration?: boolean;
      is_enabled?: boolean;
      notes?: string;
    }
  ) => apiClient.post<{ success: boolean; reminders?: ReminderItem[]; message?: string }>('/auth/reminders.php', payload),

  updateReminder: (payload: UserIdentity & { id: number; title?: string; time?: string; frequency?: string; is_enabled?: boolean }) =>
    apiClient.post<BaseResponse>('/auth/reminders.php', payload),

  deleteReminder: (id: number, userId: number) =>
    apiClient.delete<BaseResponse>('/auth/reminders.php', { params: { id, user_id: userId } }),

  getNotifications: (id: UserIdentity) =>
    apiClient.get<{ success: boolean; unread_count: number; notifications: NotificationItem[] }>(
      '/settings/notifications.php',
      { params: id }
    ),

  handleNotification: (payload: UserIdentity & { action: 'mark_read' | 'mark_all_read' | 'clear_all'; id?: number }) =>
    apiClient.post<BaseResponse>('/settings/notifications.php', payload),

  getLoginSessions: (id: UserIdentity) =>
    apiClient.get<{ success: boolean; count: number; sessions: LoginSessionItem[] }>('/auth/login_sessions.php', {
      params: id,
    }),

  logoutOtherSessions: (id: UserIdentity) =>
    apiClient.post<BaseResponse>('/auth/login_sessions.php', { ...id, action: 'logout_others' }),

  getSupportTickets: (id: UserIdentity) =>
    apiClient.get<{
      success: boolean;
      email_support?: string;
      hours?: string;
      tickets: SupportTicketItem[];
    }>('/settings/support.php', { params: id }),

  submitSupportTicket: (payload: UserIdentity & { subject: string; message: string }) =>
    apiClient.post<BaseResponse>('/settings/support.php', payload),

  getAppVersion: () =>
    apiClient.get<{
      success: boolean;
      version: string;
      version_name: string;
      build_type: string;
      is_up_to_date: boolean;
      features: string[];
    }>('/settings/app_version.php'),

  getStorageInfo: (id: UserIdentity) =>
    apiClient.get<{
      success: boolean;
      storage: {
        total_mb: number;
        health_data_mb: number;
        cache_mb: number;
        auto_backup_enabled: boolean;
        last_backup: string;
      };
    }>('/settings/data_management.php', { params: id }),

  exportHealthData: (id: UserIdentity) =>
    apiClient.post<{ success: boolean; data?: unknown; export?: unknown }>('/settings/data_management.php', {
      ...id,
      action: 'export',
    }),
};

export const vitalsApi = {
  getSummary: (id: UserIdentity) =>
    apiClient.get<VitalsSummaryResponse>('/vitals/summary.php', { params: id }),

  getHeartRate: (id: UserIdentity) =>
    apiClient.get<{
      success: boolean;
      heart_rate?: {
        current_bpm: number;
        status: string;
        resting_bpm: number;
        min_bpm: number;
        max_bpm: number;
        avg_bpm: number;
        recorded_at: string;
        chart_points: Array<{ bpm: number; time: string }>;
      };
    }>('/vitals/heart_rate.php', { params: id }),

  getBloodPressure: (id: UserIdentity) =>
    apiClient.get<{
      success: boolean;
      latest?: { id: number; systolic: number; diastolic: number; formatted: string; status: string; source: string; recorded_at: string } | null;
      history: Array<{ id: number; systolic: number; diastolic: number; formatted: string; status: string; source: string; recorded_at: string }>;
    }>('/vitals/blood_pressure.php', { params: id }),

  getSpo2: (id: UserIdentity) =>
    apiClient.get<{
      success: boolean;
      latest?: { id: number; percentage: number; formatted: string; status: string; source: string; recorded_at: string } | null;
      history: Array<{ id: number; percentage: number; formatted: string; status: string; source: string; recorded_at: string }>;
    }>('/vitals/spo2.php', { params: id }),

  getBmi: (id: UserIdentity) =>
    apiClient.get<{
      success: boolean;
      bmi?: {
        value: number;
        category: string;
        height_cm: number;
        weight_kg: number;
        age: number;
        gender: string;
        healthy_weight_range_kg: { min: number; max: number };
      };
    }>('/vitals/bmi.php', { params: id }),

  getReadings: (id: UserIdentity & { reading_type?: string; limit?: number }) =>
    apiClient.get<{ success: boolean; count: number; readings: VitalReadingItem[] }>('/vitals/readings.php', {
      params: id,
    }),

  addReading: (
    payload: UserIdentity & {
      reading_type: string;
      value_numeric?: number;
      value_secondary?: number;
      value_text?: string;
      unit?: string;
      status_label?: string;
      source?: string;
      notes?: string;
    }
  ) => apiClient.post<{ success: boolean; message?: string; reading?: VitalReadingItem }>('/vitals/readings.php', payload),

  deleteReading: (readingId: number, id: UserIdentity) =>
    apiClient.delete<BaseResponse>('/vitals/readings.php', { params: { id: readingId, ...id } }),

  logManualVitals: (
    payload: UserIdentity & {
      heart_rate?: number;
      spo2?: number;
      systolic?: number;
      diastolic?: number;
      source?: string;
      notes?: string;
    }
  ) => apiClient.post<BaseResponse>('/vitals/log_vitals.php', payload),

  getHrDetails: (id: UserIdentity) =>
    apiClient.get<VitalDetailGuidanceResponse>('/vitals/get_hr_details.php', { params: id }),

  getSpo2Details: (id: UserIdentity) =>
    apiClient.get<VitalDetailGuidanceResponse>('/vitals/get_spo2_details.php', { params: id }),

  getBpDetails: (id: UserIdentity) =>
    apiClient.get<VitalDetailGuidanceResponse>('/vitals/get_bp_details.php', { params: id }),

  getVitalAnalytics: (id: UserIdentity & { timeframe?: 'day' | 'week' | 'month' }) =>
    apiClient.get<{
      success: boolean;
      data?: {
        current_bpm?: number | null;
        formatted_time: string;
        bpm_status: string;
        status_level: string;
        average_bpm?: number | null;
        highest_bpm?: number | null;
        lowest_bpm?: number | null;
        resting_bpm?: number | null;
        trend_days: Array<{
          day: string;
          date: string;
          bpm?: number | null;
          max_bpm?: number | null;
          min_bpm?: number | null;
          has_data: boolean;
          is_today: boolean;
        }>;
        ai_insight: string;
      };
    }>('/api/bluetooth/get_vital_analytics.php', { params: id }),

  syncBluetoothVitals: (
    payload: UserIdentity & {
      mac_address?: string;
      readings: Array<{ heart_rate?: number; spo2?: number; systolic_bp?: number; diastolic_bp?: number; source?: string }>;
    }
  ) => apiClient.post<{ success: boolean; synced_count?: number; message?: string }>('/api/bluetooth/sync_vitals.php', payload),

  getConnectedDevices: (id: UserIdentity) =>
    apiClient.get<{ success: boolean; count: number; devices: ConnectedDeviceItem[] }>('/settings/devices.php', {
      params: id,
    }),

  addConnectedDevice: (
    payload: UserIdentity & { device_name: string; device_type: string; battery_level?: number; is_connected?: boolean }
  ) => apiClient.post<BaseResponse>('/settings/devices.php', payload),
};

export const sleepHydrationApi = {
  getSleep: (id: UserIdentity, date = getTodayDateStr()) =>
    apiClient.get<SleepDetailResponse>('/sleep/sleep.php', { params: { ...id, date } }),

  logSleep: (
    payload: UserIdentity & {
      date_string: string;
      bedtime: string;
      wake_time: string;
      duration_minutes: number;
      sleep_score: number;
      quality_label: string;
    }
  ) => apiClient.post<{ success: boolean; message?: string }>('/sleep/sleep.php', payload),

  resetSleep: (id: UserIdentity, date_string = getTodayDateStr()) =>
    apiClient.post<{ success: boolean; message?: string }>('/sleep/sleep.php', {
      ...id,
      date_string,
      action: 'reset',
    }),

  getHydration: (id: UserIdentity, date = getTodayDateStr()) =>
    apiClient.get<HydrationResponse>('/hydration/hydration.php', { params: { ...id, date } }),

  logWater: (payload: { email: string; amount_ml: number; date_string?: string }) =>
    apiClient.post<{
      success: boolean;
      message: string;
      total_consumed_ml: number;
      target_ml: number;
      glass_equivalent: number;
      progress_percent: number;
    }>('/hydration/hydration.php', {
      ...payload,
      date_string: payload.date_string || getTodayDateStr(),
    }),

  updateHydrationSettings: (payload: { email: string; target_ml: number; reminders_enabled: boolean }) =>
    apiClient.post<{ success: boolean; daily_target_ml: number; reminders_enabled: boolean; message?: string }>(
      '/hydration/hydration.php',
      payload
    ),

  deleteHydrationLog: (email: string, id: number) =>
    apiClient.delete<BaseResponse>('/hydration/hydration.php', { params: { email, id } }),

  resetHydrationDate: (email: string, date = getTodayDateStr()) =>
    apiClient.delete<BaseResponse>('/hydration/hydration.php', { params: { email, date } }),

  getWeeklyHydrationHistory: (id: UserIdentity) =>
    apiClient.get<{
      success: boolean;
      data?: {
        daily_target_ml: number;
        weekly_target_ml: number;
        weekly_history: Array<{
          week_label: string;
          total_volume_ml: number;
          avg_daily_ml: number;
          completion_rate_percent: number;
          is_current_week: boolean;
        }>;
      };
    }>('/api/hydration/get_weekly_history.php', { params: id }),
};

export const activityApi = {
  getSummary: (email: string) => apiClient.get<ActivitySummaryResponse>('/activity/summary.php', { params: { email } }),

  getStepGoal: (email: string) =>
    apiClient.get<{
      success: boolean;
      daily_step_goal: number;
      estimated_distance_km: number;
      estimated_calories_kcal: number;
    }>('/activity/step_goal.php', { params: { email } }),

  updateStepGoal: (payload: { email: string; daily_step_goal: number }) =>
    apiClient.post<{ success: boolean; daily_step_goal: number; message?: string }>('/activity/step_goal.php', {
      email: payload.email,
      daily_step_goal: payload.daily_step_goal,
      step_goal: payload.daily_step_goal,
    }),

  syncDailySteps: (payload: {
    email: string;
    step_count: number;
    target_steps: number;
    distance_km: number;
    calories_kcal: number;
    active_minutes: number;
  }) => apiClient.post<BaseResponse>('/steps/sync_daily_steps.php', payload),

  getSessions: (email: string, activity_type?: string, limit = 30) =>
    apiClient.get<{ success: boolean; count: number; sessions: ActivitySession[] }>('/activity/tracking.php', {
      params: { email, activity_type, limit },
    }),

  recordSession: (payload: {
    email: string;
    session_uuid: string;
    activity_type: string;
    duration_seconds: number;
    target_type?: string;
    target_value?: number;
    distance_km: number;
    calories_burned: number;
    avg_pace: string;
    avg_heart_rate?: number | null;
    steps: number;
    tracking_source?: string;
  }) => apiClient.post<BaseResponse>('/activity/tracking.php', payload),

  deleteSession: (email: string, session_uuid: string) =>
    apiClient.post<BaseResponse>('/activity/delete_session.php', null, { params: { email, session_uuid } }),

  clearHistory: (email: string) =>
    apiClient.post<BaseResponse>('/activity/clear_history.php', null, { params: { email } }),
};

export const gymApi = {
  getSplits: () =>
    apiClient.get<{
      success: boolean;
      splits: Array<{ split: string; displayName: string; description: string }>;
    }>('/gym/splits.php'),

  getExercises: (email: string) =>
    apiClient.get<{ success: boolean; count: number; exercises: ExerciseDto[] }>('/gym/exercises.php', {
      params: { email },
    }),

  addCustomExercise: (payload: {
    email: string;
    name: string;
    target_muscle: string;
    default_weight_kg: number;
    default_reps: number;
    notes?: string;
  }) => apiClient.post<{ success: boolean; message?: string; exercise?: ExerciseDto }>('/gym/exercises.php', payload),

  getGymWorkouts: (id: UserIdentity & { date?: string }) =>
    apiClient.get<{ success: boolean; count: number; workout_sessions: WorkoutSessionDto[] }>(
      '/gym/get_gym_workouts.php',
      { params: id }
    ),

  saveGymWorkout: (
    payload: UserIdentity & {
      split_name: string;
      duration_minutes: number;
      total_volume_kg: number;
      total_sets: number;
      calories_burned: number;
      exercises: Array<{
        exercise: ExerciseDto;
        sets: Array<{ setNumber: number; reps: number; weightKg: number; isCompleted: boolean }>;
        notes?: string;
      }>;
    }
  ) => apiClient.post<{ success: boolean; message: string; workout_id?: number }>('/gym/save_gym_workout.php', payload),

  deleteGymWorkout: (payload: UserIdentity & { id: number }) =>
    apiClient.post<BaseResponse>('/gym/delete_gym_workout.php', payload),

  getGymAnalytics: (id: UserIdentity & { date?: string }) =>
    apiClient.get<{ success: boolean; data?: GymAnalyticsDto }>('/gym/get_gym_analytics.php', { params: id }),

  getGymNutrition: (
    params: UserIdentity & {
      date?: string;
      target_calories?: number;
      target_protein?: number;
      target_carbs?: number;
      target_fats?: number;
    }
  ) =>
    apiClient.get<{
      success: boolean;
      date?: string;
      total_calories: number;
      total_protein: number;
      total_carbs: number;
      total_fats: number;
      target_calories: number;
      target_protein: number;
      target_carbs: number;
      target_fats: number;
      meals: GymNutritionLogDto[];
    }>('/gym/get_gym_nutrition.php', { params }),

  analyzeAndLogNutrition: (
    payload: UserIdentity & {
      meal_type: string;
      food_description: string;
      calories?: number;
      protein_g?: number;
      carbs_g?: number;
      fats_g?: number;
      save_manually?: boolean;
    }
  ) =>
    apiClient.post<{ success: boolean; message: string; data?: GymNutritionLogDto }>(
      '/gym/analyze_and_log_nutrition.php',
      payload
    ),

  deleteGymNutrition: (payload: UserIdentity & { id: number }) =>
    apiClient.post<BaseResponse>('/gym/delete_gym_nutrition.php', payload),

  getWeeklyNutritionTrend: (
    params: UserIdentity & {
      date?: string;
      target_calories?: number;
      target_protein?: number;
      target_carbs?: number;
      target_fats?: number;
    }
  ) => apiClient.get<WeeklyNutritionTrendResponse>('/gym/get_weekly_nutrition_trend.php', { params }),
};

export const nutritionApi = {
  getFoods: (email: string, q?: string, category?: string) =>
    apiClient.get<{ success: boolean; count: number; foods: FoodItem[] }>('/nutrition/foods.php', {
      params: { email, q: q || undefined, category: category || undefined },
    }),

  addCustomFood: (payload: {
    email: string;
    name: string;
    category: string;
    servingSizeAmount: number;
    servingUnit: string;
    calories: number;
    proteinGrams: number;
    carbsGrams: number;
    fatGrams: number;
  }) => apiClient.post<{ success: boolean; message?: string; food?: FoodItem }>('/nutrition/foods.php', payload),

  getGoals: (email: string) =>
    apiClient.get<{ success: boolean; nutrition_goal?: NutritionGoalDto }>('/nutrition/goals.php', { params: { email } }),

  saveGoals: (payload: { email: string } & NutritionGoalDto) =>
    apiClient.post<{ success: boolean; message?: string; nutrition_goal?: NutritionGoalDto }>(
      '/nutrition/goals.php',
      payload
    ),

  getMeals: (email: string, date = getTodayDateStr()) =>
    apiClient.get<{
      success: boolean;
      date: string;
      totals?: {
        calories: number;
        calorie_goal: number;
        protein: number;
        protein_goal: number;
        carbs: number;
        carbs_goal: number;
        fat: number;
        fat_goal: number;
      };
      meals: MealEntryDto[];
    }>('/nutrition/meals.php', { params: { email, date } }),

  logMeal: (payload: {
    email: string;
    foodId?: string;
    category: string;
    quantity: number;
    calculatedCalories: number;
    calculatedProtein: number;
    calculatedCarbs: number;
    calculatedFat: number;
    dateString: string;
  }) => apiClient.post<{ success: boolean; message?: string; entry?: MealEntryDto }>('/nutrition/meals.php', payload),

  deleteMeal: (email: string, id: string) =>
    apiClient.delete<BaseResponse>('/nutrition/meals.php', { params: { email, id } }),
};

export const aiApi = {
  getSessions: (id: UserIdentity) =>
    apiClient.get<{ success: boolean; count: number; sessions: AiChatSessionDto[] }>('/ai/sessions.php', {
      params: id,
    }),

  createSession: (user_id: number, title = 'New Chat') =>
    apiClient.post<{ success: boolean; session_id: number; session?: AiChatSessionDto }>('/ai/sessions.php', {
      user_id,
      title,
    }),

  deleteSession: (session_id: number, id: UserIdentity) =>
    apiClient.delete<BaseResponse>('/ai/sessions.php', { params: { session_id, ...id } }),

  getMessages: (id: UserIdentity & { session_id?: number }) =>
    apiClient.get<{
      success: boolean;
      session_id?: number | null;
      session_title?: string | null;
      messages: AiChatMessageDto[];
    }>('/ai/chat.php', { params: id }),

  sendMessage: (payload: {
    user_id: number;
    email: string;
    session_id?: number;
    message_text: string;
    message: string;
    conversation_history?: Array<{ role: 'user' | 'assistant'; content: string }>;
  }) =>
    apiClient.post<{
      success: boolean;
      reply?: string;
      session_id?: number;
      session_title?: string;
      user_message?: AiChatMessageDto;
      ai_response?: AiChatMessageDto;
    }>('/ai/chat.php', payload),

  clearChat: (id: UserIdentity & { session_id?: number }) =>
    apiClient.delete<BaseResponse>('/ai/chat.php', { params: id }),

  getDailyInsight: (user_id: number, refresh = false) =>
    apiClient.get<{
      success: boolean;
      insight?: { title: string; summary: string; actionable_advice?: string; wellness_score: number; date: string };
    }>('/ai/daily_insights.php', { params: { user_id, refresh: refresh ? true : undefined } }),

  getContextualInsight: (params: {
    user_id: number;
    is_bt_connected: boolean;
    hydration_ml?: number;
    sleep_text?: string;
    sleep_score?: number;
    steps?: number;
    step_goal?: number;
    target_water_ml?: number;
  }) =>
    apiClient.get<{
      success: boolean;
      score: number;
      status_headline?: string;
      status_title?: string;
      summary: string;
      action_tip?: string;
    }>('/ai/get_ai_insights.php', { params }),

  getWeeklyReport: (id: UserIdentity) =>
    apiClient.get<{ success: boolean; report?: WeeklyReportDto; data?: WeeklyReportDto }>(
      '/reports/weekly_report.php',
      { params: id }
    ),
};
