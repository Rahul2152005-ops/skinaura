import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './store/AuthContext';
import { ToastProvider } from './store/ToastContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { PatientLayout } from './layouts/PatientLayout';
import { DoctorLayout } from './layouts/DoctorLayout';
import { Skeleton } from './components/ui/Feedback';

// Route-based code splitting (PDF Step 11)
const LandingPage = lazy(() => import('./pages/LandingPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'));

const PatientDashboardPage = lazy(() => import('./pages/patient/PatientDashboardPage'));
const ScanPage = lazy(() => import('./pages/patient/ScanPage'));
const BookConsultationPage = lazy(() => import('./pages/patient/BookConsultationPage'));
const HistoryPage = lazy(() => import('./pages/patient/HistoryPage'));
const PatientReviewPage = lazy(() => import('./pages/patient/PatientReviewPage'));
const PatientCaseDetailPage = lazy(() => import('./pages/patient/PatientCaseDetailPage'));
const PatientProfilePage = lazy(() => import('./pages/patient/PatientProfilePage'));
const ArticlesPage = lazy(() => import('./pages/patient/ArticlesPage'));
const ArticleDetailPage = lazy(() => import('./pages/patient/ArticleDetailPage'));
const PatientNotificationsPage = lazy(() => import('./pages/patient/PatientNotificationsPage'));

const DoctorDashboardPage = lazy(() => import('./pages/doctor/DoctorDashboardPage'));
const DoctorCasesPage = lazy(() => import('./pages/doctor/DoctorCasesPage'));
const DoctorCaseReviewPage = lazy(() => import('./pages/doctor/DoctorCaseReviewPage'));
const DoctorProfilePage = lazy(() => import('./pages/doctor/DoctorProfilePage'));
const DoctorNotificationsPage = lazy(() => import('./pages/doctor/DoctorNotificationsPage'));

function PageLoader() {
  return (
    <div className="p-6 max-w-5xl mx-auto space-y-4">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-48 w-full rounded-2xl" />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />

              {/* Patient Routes */}
              <Route
                path="/patient/*"
                element={
                  <ProtectedRoute allowedRole="patient">
                    <PatientLayout>
                      <Routes>
                        <Route path="dashboard" element={<PatientDashboardPage />} />
                        <Route path="scan" element={<ScanPage />} />
                        <Route path="consultations/book" element={<BookConsultationPage />} />
                        <Route path="history" element={<HistoryPage />} />
                        <Route path="review" element={<PatientReviewPage />} />
                        <Route path="cases/:id" element={<PatientCaseDetailPage />} />
                        <Route path="profile" element={<PatientProfilePage />} />
                        <Route path="articles" element={<ArticlesPage />} />
                        <Route path="articles/:id" element={<ArticleDetailPage />} />
                        <Route path="notifications" element={<PatientNotificationsPage />} />
                        <Route path="*" element={<Navigate to="/patient/dashboard" replace />} />
                      </Routes>
                    </PatientLayout>
                  </ProtectedRoute>
                }
              />

              {/* Doctor Routes */}
              <Route
                path="/doctor/*"
                element={
                  <ProtectedRoute allowedRole="doctor">
                    <DoctorLayout>
                      <Routes>
                        <Route path="dashboard" element={<DoctorDashboardPage />} />
                        <Route path="cases" element={<DoctorCasesPage />} />
                        <Route path="cases/:id" element={<DoctorCaseReviewPage />} />
                        <Route path="notifications" element={<DoctorNotificationsPage />} />
                        <Route path="profile" element={<DoctorProfilePage />} />
                        <Route path="*" element={<Navigate to="/doctor/dashboard" replace />} />
                      </Routes>
                    </DoctorLayout>
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
