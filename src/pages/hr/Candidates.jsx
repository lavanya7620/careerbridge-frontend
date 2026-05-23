import { useEffect, useState } from "react"
//import { useParams } from "react-router-dom"
import { useParams, useNavigate } from "react-router-dom"
import Sidebar from "../../components/Sidebar"
import API from "../../utils/api"
import toast from "react-hot-toast"

const STATUS_OPTIONS = ["shortlisted", "interview", "offered", "rejected"]

const statusColors = {
  applied: "bg-blue-500/20 text-blue-400",
  shortlisted: "bg-yellow-500/20 text-yellow-400",
  interview: "bg-purple-500/20 text-purple-400",
  offered: "bg-green-500/20 text-green-400",
  rejected: "bg-red-500/20 text-red-400"
}

export default function Candidates() {
  const { jobId } = useParams()
  const navigate = useNavigate()
  const [candidates, setCandidates] = useState([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(null)

  const [bulking, setBulking] = useState(false)

  const bulkShortlist = async () => {
    setBulking(true)
    try {
      const res = await API.post(
        `/applications/bulk-shortlist/${jobId}?top_n=5`
      )
      toast.success(res.data.message)
      // Refresh
      const updated = await API.get(`/applications/job/${jobId}/candidates`)
      setCandidates(updated.data)
    } catch {
      toast.error("Failed")
    } finally {
      setBulking(false)
    }
  }

  useEffect(() => {
    API.get(`/applications/job/${jobId}/candidates`).then(res => {
      setCandidates(res.data)
      setLoading(false)
    })
  }, [jobId])

  const updateStatus = async (appId, status) => {
    setUpdating(appId)
    try {
      await API.put(`/applications/${appId}/status?status=${status}`)
      setCandidates(c => c.map(x =>
        x.application_id === appId ? { ...x, status } : x
      ))
      toast.success(`Status updated to ${status}`)
    } catch (err) {
      toast.error("Failed to update status")
    } finally {
      setUpdating(null)
    }
  }

  const scoreColor = (s) => {
    if (s >= 75) return "text-green-400"
    if (s >= 55) return "text-yellow-400"
    return "text-red-400"
  }

  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="mb-8">
          <h2 className="text-3xl font-bold">Candidates</h2>
          <p className="text-slate-400 mt-1">
            {candidates.length} applicants — ranked by AI match score
          </p>
        </div>

        <button onClick={bulkShortlist} disabled={bulking}
          className="px-4 py-2 bg-yellow-500/20 border border-yellow-500/30 text-yellow-400 rounded-xl text-sm hover:bg-yellow-500/40 transition disabled:opacity-60">
          {bulking ? "Shortlisting..." : "⚡ Bulk Shortlist Top 5"}
        </button>

        {loading ? (
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white/5 rounded-2xl p-6 animate-pulse h-36" />
            ))}
          </div>
        ) : candidates.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <div className="text-5xl mb-4">👥</div>
            <p>No applicants yet for this job</p>
          </div>
        ) : (
          <div className="space-y-4">
            {candidates.map((c, idx) => (
              <div key={c.application_id}
                className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-4 flex-1">
                    {/* Rank badge */}
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0
                      ${idx === 0 ? "bg-yellow-500 text-black" :
                        idx === 1 ? "bg-slate-400 text-black" :
                        idx === 2 ? "bg-amber-600 text-white" :
                        "bg-white/10 text-slate-400"}`}>
                      #{idx + 1}
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-semibold text-lg">{c.name}</h3>
                        <span className={`px-2 py-0.5 rounded-full text-xs capitalize border ${statusColors[c.status]}`}>
                          {c.status}
                        </span>
                      </div>
                      <p className="text-slate-400 text-sm mb-3">{c.email}</p>

                      {/* Skills */}
                      <div className="flex flex-wrap gap-1">
                        {c.matched_skills?.slice(0, 5).map(s => (
                          <span key={s} className="px-2 py-0.5 bg-green-500/10 text-green-400 rounded text-xs">
                            ✓ {s}
                          </span>
                        ))}
                        {c.missing_skills?.slice(0, 3).map(s => (
                          <span key={s} className="px-2 py-0.5 bg-red-500/10 text-red-400 rounded text-xs">
                            ✗ {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="ml-6 text-right shrink-0">
                    {/* Match Score */}
                    <div className={`text-3xl font-bold ${scoreColor(c.match_score)}`}>
                      {c.match_score?.toFixed(0)}%
                    </div>
                    <div className="text-xs text-slate-400 mb-3">AI match</div>

                    {/* Status Selector */}
                    <select
                      className="bg-slate-800 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none"
                      value={c.status}
                      disabled={updating === c.application_id}
                      onChange={e => updateStatus(c.application_id, e.target.value)}>
                      <option value="applied">Applied</option>
                      {STATUS_OPTIONS.map(s => (
                        <option key={s} value={s} className="capitalize">{s}</option>
                      ))}
                    </select>

                    <button
                      onClick={() => navigate(`/hr/interviews/schedule/${c.application_id}`)}
                      className="mt-2 px-3 py-1.5 bg-blue-600/20 border border-blue-500/30 text-blue-400 rounded-lg text-xs hover:bg-blue-600/40 transition w-full">
                      📅 Schedule Interview
                    </button>
                    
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