import { useState } from "react"
import { useNavigate } from "react-router-dom"
import Sidebar from "../../components/Sidebar"
import API from "../../utils/api"
import toast from "react-hot-toast"

export default function LiveMatch() {
  const navigate = useNavigate()
  const [scanning, setScanning] = useState(false)
  const [result, setResult] = useState(null)

  const runScan = async () => {
    setScanning(true)
    setResult(null)
    try {
      const res = await API.post("/live-match/scan")
      setResult(res.data)
      if (res.data.matches.length > 0) {
        toast.success(`Found ${res.data.matches.length} strong matches!`)
      } else {
        toast("No new strong matches found this time.", { icon: "🔍" })
      }
    } catch (err) {
      toast.error(err.response?.data?.detail || "Scan failed")
    } finally {
      setScanning(false)
    }
  }

  const scoreColor = (s) => {
    if (s >= 80) return "text-green-400"
    if (s >= 70) return "text-blue-400"
    return "text-yellow-400"
  }

  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto max-w-3xl">
        <div className="mb-8">
          <h2 className="text-3xl font-bold">Live Job Scanner</h2>
          <p className="text-slate-400 mt-1">
            Scan latest jobs in real-time and get instant notifications for strong matches
          </p>
        </div>

        {/* How it works */}
        <div className="bg-purple-500/5 border border-purple-500/20 rounded-2xl p-6 mb-8">
          <h3 className="font-semibold text-purple-400 mb-4">
            🔴 How Live Scanning Works
          </h3>
          <div className="space-y-3 text-sm text-slate-300">
            {[
              { icon: "📡", text: "BERT AI scans the 20 most recent jobs you haven't applied to" },
              { icon: "🎯", text: "Calculates match score for each job instantly" },
              { icon: "⚡", text: "Jobs with 70%+ match trigger real-time WebSocket notification" },
              { icon: "🔔", text: "You get a popup notification even while browsing other pages" },
              { icon: "💾", text: "All matches are saved in your notifications" }
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-3">
                <span className="text-lg">{item.icon}</span>
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Scan Button */}
        <button
          onClick={runScan}
          disabled={scanning}
          className="w-full py-5 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 rounded-2xl font-bold text-xl transition disabled:opacity-60 mb-8">
          {scanning ? (
            <div className="flex items-center justify-center gap-3">
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Scanning new jobs...</span>
            </div>
          ) : "📡 Scan Jobs Now"}
        </button>

        {/* Results */}
        {result && (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-lg">Scan Results</h3>
              <span className="text-xs text-slate-400">
                {result.total_scanned} jobs scanned
              </span>
            </div>

            {result.matches.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <div className="text-4xl mb-3">🔍</div>
                <p>No strong matches found in new jobs.</p>
                <p className="text-sm mt-1">
                  Try updating your skills or check back when new jobs are posted.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {result.matches.map((match, i) => (
                  <div key={i}
                    className="flex items-center justify-between p-4 bg-green-500/5 border border-green-500/20 rounded-xl hover:bg-green-500/10 transition cursor-pointer"
                    onClick={() => navigate(`/student/jobs/${match.job_id}`)}>
                    <div>
                      <p className="font-medium">{match.job_title}</p>
                      <p className="text-slate-400 text-sm">{match.company_name}</p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {match.matched_skills?.slice(0, 4).map(s => (
                          <span key={s}
                            className="px-2 py-0.5 bg-green-500/10 text-green-400 rounded text-xs">
                            ✓ {s}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="text-right ml-4 shrink-0">
                      <div className={`text-2xl font-bold ${scoreColor(match.match_score)}`}>
                        {match.match_score?.toFixed(0)}%
                      </div>
                      <div className="text-xs text-slate-400">match</div>
                      <button
                        className="mt-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 rounded-lg text-xs transition">
                        View Job →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}