import { useState } from "react"
import { useNavigate } from "react-router-dom"
import Sidebar from "../../components/Sidebar"
import API from "../../utils/api"
import toast from "react-hot-toast"

export default function AutoApply() {
  const navigate = useNavigate()
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState(null)

  const runAutoApply = async () => {
    setRunning(true)
    setResult(null)
    try {
      const res = await API.post("/applications/auto-apply")
      setResult(res.data)
      toast.success(res.data.message)
    } catch (err) {
      toast.error(err.response?.data?.detail || "Auto-apply failed")
    } finally {
      setRunning(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto max-w-3xl">
        <div className="mb-8">
          <h2 className="text-3xl font-bold">Auto-Apply</h2>
          <p className="text-slate-400 mt-1">
            Let AI scan all active jobs and apply automatically where you're a strong match
          </p>
        </div>

        {/* How it works */}
        <div className="bg-blue-500/5 border border-blue-500/20 rounded-2xl p-6 mb-8">
          <h3 className="font-semibold text-blue-400 mb-4">⚡ How Auto-Apply Works</h3>
          <div className="space-y-3 text-sm text-slate-300">
            {[
              { icon: "🧠", text: "BERT AI scans every active job against your resume and skills" },
              { icon: "📊", text: "Calculates a match score for each job" },
              { icon: "✅", text: "Automatically applies to jobs where your match exceeds the threshold set by HR" },
              { icon: "🔔", text: "You get a notification for every auto-application" },
              { icon: "👁️", text: "You can review all auto-applied jobs in your Applications page" },
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-3">
                <span className="text-lg">{item.icon}</span>
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Requirements check */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-8">
          <h3 className="font-semibold mb-4">Before you run</h3>
          <div className="space-y-2 text-sm">
            {[
              "Resume uploaded and analyzed",
              "Skills added to your profile",
              "Education details filled in",
            ].map((req, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center">
                  <span className="text-green-400 text-xs">✓</span>
                </div>
                <span className="text-slate-300">{req}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Run Button */}
        <button
          onClick={runAutoApply}
          disabled={running}
          className="w-full py-5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-2xl font-bold text-xl transition disabled:opacity-60 mb-8">
          {running ? (
            <div className="flex items-center justify-center gap-3">
              <div className="flex gap-1">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="w-2 h-2 bg-white rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
              <span>AI scanning all jobs...</span>
            </div>
          ) : "⚡ Run Auto-Apply Now"}
        </button>

        {/* Results */}
        {result && (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <h3 className="font-semibold text-lg mb-4">✅ Auto-Apply Results</h3>

            <div className="grid grid-cols-3 gap-4 mb-6">
              {[
                { label: "Jobs Scanned", value: result.total_scanned, color: "blue" },
                { label: "Applied To", value: result.auto_applied?.length, color: "green" },
                { label: "Already Applied", value: result.already_applied, color: "yellow" },
              ].map((s, i) => (
                <div key={i} className="bg-white/5 rounded-xl p-4 text-center">
                  <div className="text-3xl font-bold mb-1">{s.value}</div>
                  <div className="text-xs text-slate-400">{s.label}</div>
                </div>
              ))}
            </div>

            {result.auto_applied?.length > 0 ? (
              <>
                <p className="text-sm text-slate-400 mb-3">Jobs you were auto-applied to:</p>
                <div className="space-y-2">
                  {result.auto_applied.map((job, i) => (
                    <div key={i}
                      className="flex items-center justify-between p-3 bg-green-500/5 border border-green-500/20 rounded-xl">
                      <span className="text-sm font-medium">{job.job_title}</span>
                      <span className="text-green-400 text-sm font-bold">
                        {job.match_score?.toFixed(0)}% match
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-slate-400 text-sm text-center py-4">
                No new jobs matched your threshold. Try updating your skills or check back later.
              </p>
            )}

            <button onClick={() => navigate("/student/applications")}
              className="w-full mt-4 py-3 border border-white/10 rounded-xl text-slate-300 hover:bg-white/5 transition text-sm">
              View All Applications →
            </button>
          </div>
        )}
      </main>
    </div>
  )
}