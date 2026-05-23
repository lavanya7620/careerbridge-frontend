import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { Toaster } from "react-hot-toast"
import { AuthProvider, useAuth } from "./context/AuthContext"
import { ThemeProvider } from "./context/ThemeContext"
import { WebSocketProvider } from "./context/WebSocketContext"

// Public pages
import Landing from "./pages/Landing"
import Login from "./pages/Login"
import Register from "./pages/Register"
import PublicJobs from "./pages/PublicJobs"
import CompanyProfile from "./pages/CompanyProfile"

// Student pages
import StudentDashboard from "./pages/student/Dashboard"
import JobFeed from "./pages/student/JobFeed"
import JobDetail from "./pages/student/JobDetail"
import Applications from "./pages/student/Applications"
import SkillGap from "./pages/student/SkillGap"
import Resume from "./pages/student/Resume"
import Profile from "./pages/student/Profile"
import InterviewPrep from "./pages/student/InterviewPrep"
import CareerSuggestions from "./pages/student/CareerSuggestions"
import AutoApply from "./pages/student/AutoApply"
import Leaderboard from "./pages/student/Leaderboard"
import SavedJobs from "./pages/student/SavedJobs"

// HR pages
import PostJob from "./pages/hr/PostJob"
import HRDashboard from "./pages/hr/HRDashboard"
import MyJobs from "./pages/hr/MyJobs"
import Candidates from "./pages/hr/Candidates"
import HRCompanyProfile from "./pages/hr/CompanyProfile"

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard"

import Analytics from "./pages/student/Analytics"
import JobAlerts from "./pages/student/JobAlerts"
import ScheduleInterview from "./pages/hr/ScheduleInterview"

function ProtectedRoute({ children, role }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" />
  if (role && user.role !== role) return <Navigate to="/" />
  return children
}

function AppRoutes() {
  return (
    <Routes>
      {/* ── Public routes ── */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/jobs" element={<PublicJobs />} />
      <Route path="/company/:id" element={<CompanyProfile />} />

      {/* ── Student routes ── */}
      <Route path="/student/dashboard" element={
        <ProtectedRoute role="student"><StudentDashboard /></ProtectedRoute>} />

      <Route path="/student/profile" element={
        <ProtectedRoute role="student"><Profile /></ProtectedRoute>} />

      <Route path="/student/resume" element={
        <ProtectedRoute role="student"><Resume /></ProtectedRoute>} />

      <Route path="/student/jobs" element={
        <ProtectedRoute role="student"><JobFeed /></ProtectedRoute>} />

      <Route path="/student/jobs/:id" element={
        <ProtectedRoute role="student"><JobDetail /></ProtectedRoute>} />

      <Route path="/student/saved-jobs" element={
        <ProtectedRoute role="student"><SavedJobs /></ProtectedRoute>} />

      <Route path="/student/auto-apply" element={
        <ProtectedRoute role="student"><AutoApply /></ProtectedRoute>} />

      <Route path="/student/applications" element={
        <ProtectedRoute role="student"><Applications /></ProtectedRoute>} />

      <Route path="/student/skills" element={
        <ProtectedRoute role="student"><SkillGap /></ProtectedRoute>} />

      <Route path="/student/career" element={
        <ProtectedRoute role="student"><CareerSuggestions /></ProtectedRoute>} />

      <Route path="/student/leaderboard" element={
        <ProtectedRoute role="student"><Leaderboard /></ProtectedRoute>} />

      <Route path="/student/interview" element={
        <ProtectedRoute role="student"><InterviewPrep /></ProtectedRoute>} />

      {/* ── HR routes ── */}
      <Route path="/hr/dashboard" element={
        <ProtectedRoute role="hr"><HRDashboard /></ProtectedRoute>} />

      <Route path="/hr/company" element={
        <ProtectedRoute role="hr"><HRCompanyProfile /></ProtectedRoute>} />

      <Route path="/hr/post-job" element={
        <ProtectedRoute role="hr"><PostJob /></ProtectedRoute>} />

      <Route path="/hr/jobs" element={
        <ProtectedRoute role="hr"><MyJobs /></ProtectedRoute>} />

      <Route path="/hr/jobs/:jobId/candidates" element={
        <ProtectedRoute role="hr"><Candidates /></ProtectedRoute>} />

      {/* ── Admin routes ── */}
      <Route path="/admin/dashboard" element={
        <ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />

      <Route path="/student/analytics" element={
        <ProtectedRoute role="student"><Analytics /></ProtectedRoute>} />
      <Route path="/student/job-alerts" element={
        <ProtectedRoute role="student"><JobAlerts /></ProtectedRoute>} />
      <Route path="/hr/interviews/schedule/:appId" element={
        <ProtectedRoute role="hr"><ScheduleInterview /></ProtectedRoute>} />

      {/* ── Fallback ── */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <WebSocketProvider>
          <BrowserRouter>
            <Toaster position="top-right" />
            <AppRoutes />
          </BrowserRouter>
        </WebSocketProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
