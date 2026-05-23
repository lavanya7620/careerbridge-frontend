import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import Sidebar from "../../components/Sidebar"
import API from "../../utils/api"

const STATUS_STEPS = ["applied", "shortlisted", "interview", "offered"]

const statusColors = {
  applied: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  shortlisted: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  interview: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  offered: "bg-green-500/20 text-green-400 border-green-500/30",
  rejected: "bg-red-500/20 text-red-400 border-red-500/30"
}

export default function Applications() {
  const navigate = useNavigate()
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    API.get("/applications/my").then(res => {
      setApps(res.data)
      setLoading(false)
    })
  }, [])

  const scoreColor = (score) => {
    if (!score) return "text-slate-400"
    if (score >= 75) return "text-green-400"
    if (score >= 55) return "text-yellow-400"
    return "text-red-400"
  }

  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="mb-8">
          <h2 className="text-3xl font-bold">My Applications</h2>
          <p className="text-slate-400 mt-1">Track your job application pipeline</p>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          {STATUS_STEPS.map(s => {
            const count = apps.filter(a => a.status === s).length
            return (
              <div key={s} className={`border rounded-xl p-4 ${statusColors[s]}`}>
                <div className="text-2xl font-bold">{count}</div>
                <div className="text-sm capitalize">{s}</div>
              </div>
            )
          })}
        </div>

        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white/5 rounded-2xl p-6 animate-pulse h-32" />
            ))}
          </div>
        ) : apps.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <div className="text-5xl mb-4">📋</div>
            <p className="text-lg mb-4">No applications yet</p>
            <button onClick={() => navigate("/student/jobs")}
              className="px-6 py-3 bg-blue-600 rounded-xl hover:bg-blue-500 transition">
              Browse Jobs
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {apps.map(app => (
              <div key={app.id}
                className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-600/20 flex items-center justify-center font-bold text-blue-400">
                        {app.company_name?.[0]}
                      </div>
                      <div>
                        <h3 className="font-semibold">{app.job_title}</h3>
                        <p className="text-slate-400 text-sm">{app.company_name}</p>
                      </div>
                    </div>

                    {/* Status pipeline */}
                    <div className="flex items-center gap-1 mb-3">
                      {STATUS_STEPS.map((step, i) => {
                        const stepIndex = STATUS_STEPS.indexOf(app.status)
                        const isRejected = app.status === "rejected"
                        const active = i <= stepIndex && !isRejected
                        return (
                          <div key={step} className="flex items-center gap-1">
                            <div className={`px-3 py-1 rounded-full text-xs capitalize transition
                              ${active ? "bg-blue-600 text-white" : "bg-white/5 text-slate-500"}`}>
                              {step}
                            </div>
                            {i < STATUS_STEPS.length - 1 && (
                              <div className={`h-0.5 w-4 ${active ? "bg-blue-600" : "bg-white/10"}`} />
                            )}
                          </div>
                        )
                      })}
                      {app.status === "rejected" && (
                        <span className="px-3 py-1 rounded-full text-xs bg-red-500/20 text-red-400 ml-2">
                          Rejected
                        </span>
                      )}
                    </div>

                    {/* Skills */}
                    <div className="flex flex-wrap gap-1">
                      {app.matched_skills?.slice(0, 4).map(s => (
                        <span key={s} className="px-2 py-0.5 bg-green-500/10 text-green-400 rounded text-xs">✓ {s}</span>
                      ))}
                      {app.missing_skills?.slice(0, 3).map(s => (
                        <span key={s} className="px-2 py-0.5 bg-red-500/10 text-red-400 rounded text-xs">✗ {s}</span>
                      ))}
                    </div>
                  </div>

                  <div className="ml-4 text-right shrink-0">
                    <div className={`text-2xl font-bold ${scoreColor(app.match_score)}`}>
                      {app.match_score?.toFixed(0)}%
                    </div>
                    <div className="text-xs text-slate-400 mt-1">match</div>
                    <div className="text-xs text-slate-500 mt-2">
                      {new Date(app.applied_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}