import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import './index.css';
import Hero from './components/Hero';
import Portals from './components/Portals';
import About from './components/About';
import Footer from './components/Footer';
import QuranPage from './pages/quran/QuranPage';
import QuranFaqPage from './pages/quran/QuranFaqPage';
import ChooseTeacherPage from './pages/quran/ChooseTeacherPage';
import TeacherListPage from './pages/quran/TeacherListPage';
import TeacherProfilePage from './pages/quran/TeacherProfilePage';
import FaqPage from './pages/FaqPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsPage from './pages/TermsPage';
import ScrollToTop from './components/ScrollToTop';
import FloatingWhatsApp from './components/FloatingWhatsApp';
import AccountLink from './components/AccountLink';
import DarkModeToggle from './components/DarkModeToggle';
import LanguageSwitcher from './components/LanguageSwitcher';
import { AuthProvider } from './context/AuthContext';
import RequireAuth from './components/RequireAuth';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import QuranAdminDashboard from './pages/admin/QuranAdminDashboard';
import TeachersManagementPage from './pages/admin/TeachersManagementPage';
import FaqManagementPage from './pages/admin/FaqManagementPage';
import QuranFaqManagementPage from './pages/admin/QuranFaqManagementPage';
import PagesManagementPage from './pages/admin/PagesManagementPage';
import TeacherReviewsManagementPage from './pages/admin/TeacherReviewsManagementPage';
import QuranReviewsManagementPage from './pages/admin/QuranReviewsManagementPage';
import NewsletterSubscribersPage from './pages/admin/NewsletterSubscribersPage';
import CompetitionsPage from './pages/quran/CompetitionsPage';
import CompetitionDetailsPage from './pages/quran/CompetitionDetailsPage';
import CompetitionsManagementPage from './pages/admin/CompetitionsManagementPage';
import CompetitionStudentsPage from './pages/admin/CompetitionStudentsPage';
import CoursesManagementPage from './pages/admin/CoursesManagementPage';
import CourseStudentsProgressPage from './pages/admin/CourseStudentsProgressPage';
import CoursesPage from './pages/quran/CoursesPage';
import CourseLecturesManagementPage from './pages/admin/CourseLecturesManagementPage';
import CourseDetailPage from './pages/quran/CourseDetailPage';
import CourseWatchPage from './pages/quran/CourseWatchPage';

// Student Pages
import StudentLoginPage from './pages/student/StudentLoginPage';
import StudentSignupPage from './pages/student/StudentSignupPage';
import RequireStudent from './components/RequireStudent';
import StudentDashboard from './pages/student/StudentDashboard';
import StudentQuranLessons from './pages/student/StudentQuranLessons';
import StudentProfilePage from './pages/student/StudentProfilePage';

// Admin Users Pages
import UsersManagementPage from './pages/admin/UsersManagementPage';
import UserDetailPage from './pages/admin/UserDetailPage';
import StudentRequestsPage from './pages/admin/StudentRequestsPage';

import {
  LanguageSync,
  PREFIXED_LANGUAGES,
  SeoHead,
  stripLanguagePrefix,
} from './i18n';

const PUBLIC_ROUTE_PREFIXES = [
  '',
  ...PREFIXED_LANGUAGES.map((lang) => `/${lang}`),
];

function HomePage() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--t-bg)' }}>
      {/* Floating controls */}
      <div className="absolute start-5 top-5 z-50 max-w-[calc(100%-10rem)]">
        <AccountLink />
      </div>
      <div className="fixed top-5 end-5 z-50 flex items-center gap-2">
        <LanguageSwitcher />
        <DarkModeToggle />
      </div>
      <Hero />
      <Portals />
      <About />
      <Footer />
    </div>
  );
}

function ProtectedAdmin({ children }) {
  return (
    <RequireAuth>
      <AdminLayout>
        {children}
      </AdminLayout>
    </RequireAuth>
  );
}

function AdminPrefixRedirect() {
  const location = useLocation();
  const targetPath = stripLanguagePrefix(location.pathname);
  return <Navigate to={`${targetPath}${location.search}${location.hash}`} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <LanguageSync />
      <SeoHead />
      <ScrollToTop />
      <FloatingWhatsApp />
      <Routes>
        {/* Localized public & student routes ('', '/en', '/tr') */}
        {PUBLIC_ROUTE_PREFIXES.map((prefix) => (
          <Route key={prefix || 'default'} path={prefix || '/'}>
            <Route index element={<HomePage />} />
            <Route path="faq" element={<FaqPage />} />
            <Route path="privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="terms" element={<TermsPage />} />
            <Route path="quran" element={<QuranPage />} />
            <Route path="quran/faq" element={<QuranFaqPage />} />
            <Route path="quran/teachers" element={<ChooseTeacherPage />} />
            <Route path="quran/teachers/:gender" element={<TeacherListPage />} />
            <Route path="quran/teachers/:gender/:id" element={<TeacherProfilePage />} />
            <Route path="quran/competitions" element={<CompetitionsPage />} />
            <Route path="quran/competition/:slug" element={<CompetitionDetailsPage />} />
            <Route path="quran/courses" element={<CoursesPage />} />
            <Route path="quran/courses/:courseSlug/watch/:lectureSlug" element={<CourseWatchPage />} />
            <Route path="quran/courses/:courseSlug/watch" element={<CourseWatchPage />} />
            <Route path="quran/courses/:slug" element={<CourseDetailPage />} />

            {/* Student auth & pages */}
            <Route path="quran/student/login" element={<StudentLoginPage />} />
            <Route path="quran/student/signup" element={<StudentSignupPage />} />
            <Route path="quran/student/dashboard" element={<RequireStudent><StudentDashboard /></RequireStudent>} />
            <Route path="quran/student/dashbaord" element={<RequireStudent><StudentDashboard /></RequireStudent>} />
            <Route path="quran/student/lessons" element={<RequireStudent><StudentQuranLessons /></RequireStudent>} />
            <Route path="quran/student/profile" element={<RequireStudent><StudentProfilePage /></RequireStudent>} />
          </Route>
        ))}

        {/* Redirect /en/admin/* and /tr/admin/* -> /admin/* */}
        {PREFIXED_LANGUAGES.map((lang) => (
          <Route
            key={`admin-redirect-${lang}`}
            path={`/${lang}/admin/*`}
            element={<AdminPrefixRedirect />}
          />
        ))}

        {/* Admin auth (Arabic-only, unprefixed) */}
        <Route path="/admin/login" element={<AdminLoginPage />} />

        {/* Protected admin routes — Main Platform */}
        <Route path="/admin" element={<ProtectedAdmin><AdminDashboard /></ProtectedAdmin>} />
        <Route path="/admin/faq" element={<ProtectedAdmin><FaqManagementPage /></ProtectedAdmin>} />
        <Route path="/admin/pages" element={<ProtectedAdmin><PagesManagementPage /></ProtectedAdmin>} />

        {/* Protected admin routes — Quran Platform */}
        <Route path="/admin/quran" element={<ProtectedAdmin><QuranAdminDashboard /></ProtectedAdmin>} />
        <Route path="/admin/quran/teachers" element={<ProtectedAdmin><TeachersManagementPage /></ProtectedAdmin>} />
        <Route path="/admin/quran/teachers/:id/reviews" element={<ProtectedAdmin><TeacherReviewsManagementPage /></ProtectedAdmin>} />
        <Route path="/admin/quran/reviews" element={<ProtectedAdmin><QuranReviewsManagementPage /></ProtectedAdmin>} />
        <Route path="/admin/quran/newsletter" element={<ProtectedAdmin><NewsletterSubscribersPage /></ProtectedAdmin>} />
        <Route path="/admin/quran/faq" element={<ProtectedAdmin><QuranFaqManagementPage /></ProtectedAdmin>} />
        <Route path="/admin/quran/competitions" element={<ProtectedAdmin><CompetitionsManagementPage /></ProtectedAdmin>} />
        <Route path="/admin/quran/competitions/:slug/students" element={<ProtectedAdmin><CompetitionStudentsPage /></ProtectedAdmin>} />
        <Route path="/admin/quran/courses" element={<ProtectedAdmin><CoursesManagementPage /></ProtectedAdmin>} />
        <Route path="/admin/quran/courses/:id/lectures" element={<ProtectedAdmin><CourseLecturesManagementPage /></ProtectedAdmin>} />
        <Route path="/admin/quran/courses/:id/students" element={<ProtectedAdmin><CourseStudentsProgressPage /></ProtectedAdmin>} />
        <Route path="/admin/quran/users" element={<ProtectedAdmin><UsersManagementPage /></ProtectedAdmin>} />
        <Route path="/admin/quran/users/:id" element={<ProtectedAdmin><UserDetailPage /></ProtectedAdmin>} />
        <Route path="/admin/quran/requests" element={<ProtectedAdmin><StudentRequestsPage /></ProtectedAdmin>} />

        {/* Redirect old /admin/teachers -> /admin/quran/teachers */}
        <Route path="/admin/teachers" element={<Navigate to="/admin/quran/teachers" replace />} />
      </Routes>
    </AuthProvider>
  );
}
