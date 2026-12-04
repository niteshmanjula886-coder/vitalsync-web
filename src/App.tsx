import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { ProtectedRoute } from './components/layout/ProtectedRoute';

import { OnboardingPage } from './pages/auth/OnboardingPage';
import { LoginPage } from './pages/auth/LoginPage';
import { SignUpPage } from './pages/auth/SignUpPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ProfileSetupPage } from './pages/auth/ProfileSetupPage';
import { WelcomePage } from './pages/auth/WelcomePage';

import { HomePage } from './pages/dashboard/HomePage';
import { VitalsHubPage } from './pages/vitals/VitalsHubPage';
import { HeartRateDetailPage } from './pages/vitals/HeartRateDetailPage';
import { BloodPressureDetailPage } from './pages/vitals/BloodPressureDetailPage';
import { Spo2DetailPage } from './pages/vitals/Spo2DetailPage';
import { BmiDetailPage } from './pages/vitals/BmiDetailPage';
import { StepCountDetailPage } from './pages/vitals/StepCountDetailPage';
import { SleepDetailPage } from './pages/vitals/SleepDetailPage';
import { HydrationDetailPage } from './pages/vitals/HydrationDetailPage';
import { ConnectedDevicesPage } from './pages/vitals/ConnectedDevicesPage';

import { StartActivityPage } from './pages/activity/StartActivityPage';
import { ActivityTrackerPage } from './pages/activity/ActivityTrackerPage';
import { ActivityHistoryPage } from './pages/activity/ActivityHistoryPage';

import { GymHubPage } from './pages/gym/GymHubPage';
import { WorkoutSplitSelectPage } from './pages/gym/WorkoutSplitSelectPage';
import { ExerciseLibraryPage } from './pages/gym/ExerciseLibraryPage';
import { ActiveWorkoutPage } from './pages/gym/ActiveWorkoutPage';
import { WorkoutHistoryPage } from './pages/gym/WorkoutHistoryPage';
import { FitnessProgressPage } from './pages/gym/FitnessProgressPage';

import { NutritionDashboardPage } from './pages/nutrition/NutritionDashboardPage';
import { FoodSearchPage } from './pages/nutrition/FoodSearchPage';
import { FoodDetailsPage } from './pages/nutrition/FoodDetailsPage';
import { DailyMealHistoryPage } from './pages/nutrition/DailyMealHistoryPage';
import { NutritionGoalsPage } from './pages/nutrition/NutritionGoalsPage';

import { AiAnalyticsPage } from './pages/ai/AiAnalyticsPage';
import { AiChatPage } from './pages/ai/AiChatPage';
import { WeeklyReportPage } from './pages/ai/WeeklyReportPage';

import { ProfileHubPage } from './pages/profile/ProfileHubPage';
import { PersonalInfoPage } from './pages/profile/PersonalInfoPage';
import { HealthGoalsPage } from './pages/profile/HealthGoalsPage';
import { RemindersPage } from './pages/profile/RemindersPage';
import { NotificationsPage } from './pages/profile/NotificationsPage';
import { PrivacySecurityPage } from './pages/profile/PrivacySecurityPage';
import { SettingsPage } from './pages/profile/SettingsPage';
import {
  AboutPage,
  DataManagementPage,
  PermissionsPage,
  SupportPage,
} from './pages/profile/DataSupportAboutPages';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/profile-setup" element={<ProfileSetupPage />} />
          <Route path="/welcome" element={<WelcomePage />} />

          <Route element={<AppShell />}>
            <Route path="/" element={<HomePage />} />

            <Route path="/vitals" element={<VitalsHubPage />} />
            <Route path="/vitals/heart-rate" element={<HeartRateDetailPage />} />
            <Route path="/vitals/blood-pressure" element={<BloodPressureDetailPage />} />
            <Route path="/vitals/spo2" element={<Spo2DetailPage />} />
            <Route path="/vitals/bmi" element={<BmiDetailPage />} />
            <Route path="/vitals/steps" element={<StepCountDetailPage />} />
            <Route path="/vitals/sleep" element={<SleepDetailPage />} />
            <Route path="/vitals/hydration" element={<HydrationDetailPage />} />
            <Route path="/vitals/devices" element={<ConnectedDevicesPage />} />

            <Route path="/activity/start" element={<StartActivityPage />} />
            <Route path="/activity/track/:type" element={<ActivityTrackerPage />} />
            <Route path="/activity/history" element={<ActivityHistoryPage />} />

            <Route path="/gym" element={<GymHubPage />} />
            <Route path="/gym/splits" element={<WorkoutSplitSelectPage />} />
            <Route path="/gym/exercises" element={<ExerciseLibraryPage />} />
            <Route path="/gym/active-workout" element={<ActiveWorkoutPage />} />
            <Route path="/gym/history" element={<WorkoutHistoryPage />} />
            <Route path="/gym/progress" element={<FitnessProgressPage />} />

            <Route path="/nutrition" element={<NutritionDashboardPage />} />
            <Route path="/nutrition/search" element={<FoodSearchPage />} />
            <Route path="/nutrition/foods/:id" element={<FoodDetailsPage />} />
            <Route path="/nutrition/history" element={<DailyMealHistoryPage />} />
            <Route path="/nutrition/goals" element={<NutritionGoalsPage />} />

            <Route path="/ai" element={<AiAnalyticsPage />} />
            <Route path="/ai/chat" element={<AiChatPage />} />
            <Route path="/reports/weekly" element={<WeeklyReportPage />} />

            <Route path="/profile" element={<ProfileHubPage />} />
            <Route path="/profile/personal-info" element={<PersonalInfoPage />} />
            <Route path="/profile/health-goals" element={<HealthGoalsPage />} />
            <Route path="/profile/reminders" element={<RemindersPage />} />
            <Route path="/profile/notifications" element={<NotificationsPage />} />
            <Route path="/profile/privacy" element={<PrivacySecurityPage />} />
            <Route path="/profile/settings" element={<SettingsPage />} />
            <Route path="/profile/permissions" element={<PermissionsPage />} />
            <Route path="/profile/data-management" element={<DataManagementPage />} />
            <Route path="/profile/support" element={<SupportPage />} />
            <Route path="/profile/about" element={<AboutPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
