import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import Sidebar from "../../components/Sidebar"
import API from "../../utils/api"

const growthColors = {
  "Very High": "text-green-400 bg-green-500/10 border-green-500/30",
  "High": "text-blue-400 bg-blue-500/10 border-blue-500/30",
  "Medium": "text-yellow-400 bg-yellow-500/10 border-yellow-500/30"
}

export default function CareerSuggestions() {
  const navigate = useNavigate()
  const [suggestions, setSuggestions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    API.get("/profile/career-suggestions").then(res => {
      setSuggestions(res.data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const scoreColor = (s) => {
    if (s >= 70) return "text-green-400"
    if (s >= 50) return "text-yellow-400"
    return "text-red-400"
  }

  const scoreBg = (s) => {
    if (s >= 70) return "bg-green-500"
    if (s >= 50) return "bg-yellow-500"
    return "bg-red-500"
  }

  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="mb-8">
          <h2 className="text-3xl font-bold">Career Suggestions</h2>
          <p className="text-slate-400 mt-1">
            AI-powered career paths matched to your skills profile
          </p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white/5 rounded-2xl p-6 animate-pulse h-48" />
            ))}
          </div>
        ) : suggestions.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <div className="text-5xl mb-4">🧭</div>
            <p className="text-lg mb-4">Add skills to your profile to get career suggestions</p>
            <button onClick={() => navigate("/student/profile")}
              className="px-6 py-3 bg-blue-600 rounded-xl hover:bg-blue-500 transition">
              Update Profile
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {suggestions.map((role, i) => (
              <div key={i}
                className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 hover:border-blue-500/30 transition">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-4">
                    {/* Rank */}
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0
                      ${i === 0 ? "bg-yellow-500 text-black" :
                        i === 1 ? "bg-slate-400 text-black" :
                        i === 2 ? "bg-amber-600 text-white" :
                        "bg-white/10 text-slate-400"}`}>
                      #{i + 1}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">{role.title}</h3>
                      <p className="text-slate-400 text-sm mt-0.5">{role.description}</p>
                    </div>
                  </div>

                  <div className="text-right shrink-0 ml-4">
                    <div className={`text-3xl font-bold ${scoreColor(role.match_score)}`}>
                      {role.match_score}%
                    </div>
                    <div className="text-xs text-slate-400">match</div>
                  </div>
                </div>

                {/* Match bar */}
                <div className="w-full bg-white/10 rounded-full h-2 mb-4">
                  <div className={`${scoreBg(role.match_score)} h-2 rounded-full transition-all`}
                    style={{ width: `${role.match_score}%` }} />
                </div>

                {/* Stats row */}
                <div className="flex gap-4 mb-4 text-sm">
                  <span className="text-green-400">💰 {role.avg_salary}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs border ${growthColors[role.growth]}`}>
                    📈 {role.growth} growth
                  </span>
                </div>

                {/* Skills */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-green-400 font-medium mb-2">
                      ✅ You have ({role.matched_skills.length})
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {role.matched_skills.map(s => (
                        <span key={s}
                          className="px-2 py-0.5 bg-green-500/10 border border-green-500/20 rounded-md text-xs text-green-400">
                          {s}
                        </span>
                      ))}
                      {role.matched_skills.length === 0 &&
                        <p className="text-slate-500 text-xs">No matching skills yet</p>}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-red-400 font-medium mb-2">
                      📚 To learn ({role.missing_skills.length})
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {role.missing_skills.slice(0, 4).map(s => (
                        <span key={s}
                          className="px-2 py-0.5 bg-red-500/10 border border-red-500/20 rounded-md text-xs text-red-400">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 mt-4">
                  <button
                    onClick={() => navigate("/student/skills")}
                    className="px-4 py-2 bg-blue-600/20 border border-blue-500/30 text-blue-400 rounded-xl text-sm hover:bg-blue-600/40 transition">
                    View Learning Roadmap
                  </button>
                  <button
                    onClick={() => navigate(`/student/jobs?search=${role.title}`)}
                    className="px-4 py-2 bg-white/5 border border-white/10 text-slate-300 rounded-xl text-sm hover:bg-white/10 transition">
                    Browse {role.title} Jobs
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}