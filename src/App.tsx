import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/contexts/AuthContext';
import { AdminRoute, ProtectedRoute } from '@/routes/ProtectedRoute';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { LandingPage } from '@/pages/LandingPage';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage';
import { ContactPage } from '@/pages/ContactPage';
import { PrivacyPolicyPage } from '@/pages/PrivacyPolicyPage';
import { TermsPage } from '@/pages/TermsPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

const DashboardPage = lazy(() =>
  import('@/pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const ProfilePage = lazy(() =>
  import('@/pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const ExperiencePage = lazy(() =>
  import('@/pages/ExperiencePage').then((m) => ({ default: m.ExperiencePage }))
);
const SkillDNAPage = lazy(() =>
  import('@/pages/SkillDNAPage').then((m) => ({ default: m.SkillDNAPage }))
);
const CareerMatchPage = lazy(() =>
  import('@/pages/CareerMatchPage').then((m) => ({ default: m.CareerMatchPage }))
);
const SkillGapPage = lazy(() =>
  import('@/pages/SkillGapPage').then((m) => ({ default: m.SkillGapPage }))
);
const LearningRoadmapPage = lazy(() =>
  import('@/pages/LearningRoadmapPage').then((m) => ({ default: m.LearningRoadmapPage }))
);
const ResumeBuilderPage = lazy(() =>
  import('@/pages/ResumeBuilderPage').then((m) => ({ default: m.ResumeBuilderPage }))
);
const MentorshipPage = lazy(() =>
  import('@/pages/MentorshipPage').then((m) => ({ default: m.MentorshipPage }))
);
const OpportunitiesPage = lazy(() =>
  import('@/pages/OpportunitiesPage').then((m) => ({ default: m.OpportunitiesPage }))
);
const SettingsPage = lazy(() =>
  import('@/pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const AdminPage = lazy(() =>
  import('@/pages/AdminPage').then((m) => ({ default: m.AdminPage }))
);
// New pages
const TransitionBridgePage = lazy(() =>
  import('@/pages/TransitionBridgePage').then((m) => ({ default: m.TransitionBridgePage }))
);
const SkillTranslatorPage = lazy(() =>
  import('@/pages/SkillTranslatorPage').then((m) => ({ default: m.SkillTranslatorPage }))
);
const SkillEvidencePage = lazy(() =>
  import('@/pages/SkillEvidencePage').then((m) => ({ default: m.SkillEvidencePage }))
);
const CareerReadinessPage = lazy(() =>
  import('@/pages/CareerReadinessPage').then((m) => ({ default: m.CareerReadinessPage }))
);
const FamilySupportPage = lazy(() =>
  import('@/pages/FamilySupportPage').then((m) => ({ default: m.FamilySupportPage }))
);

function PageFallback() {
  return (
    <div className="min-h-screen p-8" style={{ background: 'var(--bg-primary)' }}>
      <LoadingSkeleton rows={3} />
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />

            {/* Protected Routes */}
            <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="/experience" element={<ProtectedRoute><ExperiencePage /></ProtectedRoute>} />
            <Route path="/skilldna" element={<ProtectedRoute><SkillDNAPage /></ProtectedRoute>} />
            <Route path="/career-match" element={<ProtectedRoute><CareerMatchPage /></ProtectedRoute>} />
            <Route path="/skill-gap" element={<ProtectedRoute><SkillGapPage /></ProtectedRoute>} />
            <Route path="/learning-roadmap" element={<ProtectedRoute><LearningRoadmapPage /></ProtectedRoute>} />
            <Route path="/resume-builder" element={<ProtectedRoute><ResumeBuilderPage /></ProtectedRoute>} />
            <Route path="/mentorship" element={<ProtectedRoute><MentorshipPage /></ProtectedRoute>} />
            <Route path="/opportunities" element={<ProtectedRoute><OpportunitiesPage /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />

            {/* New Feature Routes */}
            <Route path="/transition-bridge" element={<ProtectedRoute><TransitionBridgePage /></ProtectedRoute>} />
            <Route path="/skill-translator" element={<ProtectedRoute><SkillTranslatorPage /></ProtectedRoute>} />
            <Route path="/skill-evidence" element={<ProtectedRoute><SkillEvidencePage /></ProtectedRoute>} />
            <Route path="/career-readiness" element={<ProtectedRoute><CareerReadinessPage /></ProtectedRoute>} />
            <Route path="/family-support" element={<ProtectedRoute><FamilySupportPage /></ProtectedRoute>} />

            <Route path="/admin" element={<AdminRoute><AdminPage /></AdminRoute>} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: 'var(--bg-card)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-color)',
              borderRadius: '12px',
              fontSize: '13px',
            },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
