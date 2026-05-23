import { useState } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import NotificationBell from "./NotificationBell"
import ThemeToggle from "./ThemeToggle"

const studentLinks = [
  { path: "/student/dashboard", icon: "🏠", label: "Dashboard" },
  { path: "/student/profile", icon: "👤", label: "My Profile" },
  { path: "/student/resume", icon: "📄", label: "Resume" },
  { path: "/student/jobs", icon: "💼", label: "Job Feed" },
  { path: "/student/saved-jobs", icon: "🔖", label: "Saved Jobs" },
  { path: "/student/auto-apply", icon: "⚡", label: "Auto-Apply" },
  { path: "/student/live-match", icon: "📡", label: "Live Scanner" },
  { path: "/student/applications", icon: "📋", label: "Applications" },
  { path: "/student/skills", icon: "📈", label: "Skill Gap" },
  { path: "/student/career", icon: "🧭", label: "Career Path" },
  { path: "/student/analytics", icon: "📊", label: "Market Analytics" },
  { path: "/student/job-alerts", icon: "🔔", label: "Job Alerts" },
  { path: "/student/leaderboard", icon: "🏆", label: "Leaderboard" },
  { path: "/student/interview", icon: "🎯", label: "Interview Prep" },
]

const hrLinks = [
  { path: "/hr/dashboard", icon: "🏠", label: "Dashboard" },
  { path: "/hr/company", icon: "🏢", label: "Company Profile" },
  { path: "/hr/post-job", icon: "➕", label: "Post Job" },
  { path: "/hr/jobs", icon: "💼", label: "My Jobs" },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const links = user?.role === "hr" ? hrLinks : studentLinks
  const [mobileOpen, setMobileOpen] = useState(false)

  const NavContent = () => (
    <>
      {/* Logo */}
      <div className="px-6 py-5 border-b border-white/10">
        <h1 className="text-xl font-bold text-blue-400">
          CareerBridge <span className="text-white">AI</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1 capitalize">
          {user?.role} Portal
        </p>
      </div>

      {/* User info + actions */}
      <div className="px-4 py-4 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center font-bold text-sm shrink-0">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
            <p className="text-xs text-slate-400 capitalize">{user?.role}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <NotificationBell />
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {links.map(link => {
          const active = location.pathname === link.path
          return (
            <button key={link.path}
              onClick={() => {
                navigate(link.path)
                setMobileOpen(false)
              }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition
                ${active
                  ? "bg-blue-600 text-white font-medium"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"}`}>
              <span>{link.icon}</span>
              <span>{link.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-white/10">
        <button
          onClick={() => { logout(); navigate("/") }}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition">
          <span>🚪</span>
          <span>Logout</span>
        </button>
      </div>
    </>
  )

  return (
    <>
      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 bg-slate-900 border-b border-white/10 flex items-center justify-between px-4 py-3">
        <h1 className="text-lg font-bold text-blue-400">
          CareerBridge <span className="text-white">AI</span>
        </h1>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <NotificationBell />
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-lg hover:bg-white/10 transition text-white text-xl">
            {mobileOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setMobileOpen(false)} />
      )}

      {/* Mobile drawer */}
      <div className={`md:hidden fixed top-0 left-0 h-full w-64 bg-slate-900 z-40 flex flex-col transform transition-transform duration-300
        ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <NavContent />
      </div>

      {/* Desktop sidebar */}
      <div className="hidden md:flex w-64 min-h-screen bg-slate-900 border-r border-white/10 flex-col shrink-0">
        <NavContent />
      </div>

      {/* Mobile top padding spacer */}
      <div className="md:hidden h-14 shrink-0" />
    </>
  )
}