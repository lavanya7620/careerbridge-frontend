import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../../context/AuthContext"
import Sidebar from "../../components/Sidebar"
import API from "../../utils/api"
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadialBarChart, RadialBar } from "recharts"
import OnboardingWizard from "../../components/OnboardingWizard"

export default function StudentDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    API.get("/profile/stats").then(res => {
      setStats(res.data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const statCards = stats ? [
    { label: "Applications", value: stats.total_applications, icon: "📋", color: "blue" },
    { label: "Shortlisted", value: stats.shortlisted, icon: "⭐", color: "yellow" },
    { label: "Interviews", value: stats.interviews, icon: "🎯", color: "purple" },
    { label: "Offers", value: stats.offers, icon: "🎉", color: "green" },
  ] : []

  const chartData = stats ? [
    { name: "Applied", value: stats.total_applications, fill: "#3B82F6" },
    { name: "Shortlisted", value: stats.shortlisted, fill: "#EAB308" },
    { name: "Interviews", value: stats.interviews, fill: "#A855F7" },
    { name: "Offers", value: stats.offers, fill: "#22C55E" },
  ] : []

  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">

        {/* Header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold">
            Good morning, <span className="text-blue-400">{user?.name?.split(" ")[0]}</span> 👋
          </h2>
          <p className="text-slate-400 mt-1">Here's your career progress at a glance</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white/5 rounded-2xl p-6 animate-pulse h-32" />
            ))}
          </div>
        ) : (
          <>
          <OnboardingWizard />
            {/* Stat Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
              {statCards.map((s, i) => (
                <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition">
                  <div className="text-3xl mb-3">{s.icon}</div>
                  <div className="text-3xl font-bold mb-1">{s.value}</div>
                  <div className="text-slate-400 text-sm">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {/* Application funnel */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <h3 className="font-semibold mb-4 text-lg">Application Funnel</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={chartData}>
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip contentStyle={{ background: "#1e293b", border: "none", borderRadius: 8 }} />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <rect key={index} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Resume scores */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <h3 className="font-semibold mb-4 text-lg">Resume Health</h3>
                {stats?.resume_score ? (
                  <div className="space-y-4">
                    {[
                      { label: "Overall Score", value: stats.resume_score, color: "bg-blue-500" },
                      { label: "ATS Score", value: stats.ats_score, color: "bg-purple-500" },
                    ].map((item, i) => (
                      <div key={i}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-slate-300">{item.label}</span>
                          <span className="font-medium">{item.value?.toFixed(0)}%</span>
                        </div>
                        <div className="w-full bg-white/10 rounded-full h-2">
                          <div className={`${item.color} h-2 rounded-full transition-all`}
                            style={{ width: `${item.value}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-32 text-center">
                    <p className="text-slate-400 mb-3">No resume uploaded yet</p>
                    <button onClick={() => navigate("/student/resume")}
                      className="px-4 py-2 bg-blue-600 rounded-lg text-sm hover:bg-blue-500 transition">
                      Upload Resume
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <h3 className="font-semibold mb-4 text-lg">Quick Actions</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: "Browse Jobs", icon: "💼", path: "/student/jobs" },
                  { label: "Update Profile", icon: "👤", path: "/student/profile" },
                  { label: "Upload Resume", icon: "📄", path: "/student/resume" },
                  { label: "Skill Gap", icon: "📈", path: "/student/skills" },
                ].map((action, i) => (
                  <button key={i} onClick={() => navigate(action.path)}
                    className="flex flex-col items-center gap-2 p-4 rounded-xl border border-white/10 hover:bg-white/10 hover:border-blue-500/50 transition">
                    <span className="text-2xl">{action.icon}</span>
                    <span className="text-sm text-slate-300">{action.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Profile completion warning */}
            {!stats?.profile_complete && (
              <div className="mt-6 bg-yellow-500/10 border border-yellow-500/30 rounded-2xl p-5 flex items-center justify-between">
                <div>
                  <p className="font-medium text-yellow-400">⚠️ Complete your profile</p>
                  <p className="text-slate-400 text-sm mt-1">Add your bio, education, and skills to get better job matches</p>
                </div>
                <button onClick={() => navigate("/student/profile")}
                  className="px-4 py-2 bg-yellow-500 text-black rounded-lg text-sm font-medium hover:bg-yellow-400 transition">
                  Complete Now
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}