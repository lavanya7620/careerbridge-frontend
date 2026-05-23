import { useEffect, useState } from "react"
import Sidebar from "../../components/Sidebar"
import API from "../../utils/api"
import { useAuth } from "../../context/AuthContext"

export default function Leaderboard() {
  const { user } = useAuth()
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [myRank, setMyRank] = useState(null)

  useEffect(() => {
    API.get("/leaderboard/").then(res => {
      setData(res.data)
      const me = res.data.find(u => u.is_current_user)
      if (me) setMyRank(me.rank)
      setLoading(false)
    })
  }, [])

  const rankStyle = (rank) => {
    if (rank === 1) return "bg-yellow-500 text-black"
    if (rank === 2) return "bg-slate-300 text-black"
    if (rank === 3) return "bg-amber-600 text-white"
    return "bg-white/10 text-slate-400"
  }

  const rankEmoji = (rank) => {
    if (rank === 1) return "🥇"
    if (rank === 2) return "🥈"
    if (rank === 3) return "🥉"
    return `#${rank}`
  }

  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="mb-8">
          <h2 className="text-3xl font-bold">Student Leaderboard</h2>
          <p className="text-slate-400 mt-1">
            Top students ranked by resume score, skills, and shortlist rate
          </p>
        </div>

        {/* Your rank card */}
        {myRank && (
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-2xl p-5 mb-8 flex items-center justify-between">
            <div>
              <p className="text-blue-400 font-semibold">Your current rank</p>
              <p className="text-slate-400 text-sm mt-0.5">
                Keep improving your profile to climb higher
              </p>
            </div>
            <div className="text-4xl font-bold text-blue-400">
              #{myRank}
            </div>
          </div>
        )}

        {/* Score breakdown legend */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-6 flex gap-6 text-xs text-slate-400">
          <span>📊 Score = 50% Resume score</span>
          <span>+ 30% Shortlist rate</span>
          <span>+ 20% Skill count</span>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white/5 rounded-2xl p-5 animate-pulse h-20" />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {data.map((entry) => (
              <div key={entry.user_id}
                className={`rounded-2xl p-5 border transition
                  ${entry.is_current_user
                    ? "bg-blue-500/10 border-blue-500/30"
                    : "bg-white/5 border-white/10 hover:bg-white/10"}`}>
                <div className="flex items-center gap-4">
                  {/* Rank badge */}
                  <div className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${rankStyle(entry.rank)}`}>
                    {rankEmoji(entry.rank)}
                  </div>

                  {/* Name + badge */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold">
                        {entry.name}
                        {entry.is_current_user && (
                          <span className="ml-2 text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full">
                            You
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="flex gap-4 text-xs text-slate-400 mt-1">
                      <span>📄 Resume: {entry.resume_score}%</span>
                      <span>🛠 Skills: {entry.skill_count}</span>
                      <span>📋 Apps: {entry.applications}</span>
                      <span>⭐ Shortlisted: {entry.shortlisted}</span>
                    </div>
                  </div>

                  {/* Composite score */}
                  <div className="text-right shrink-0">
                    <div className="text-2xl font-bold text-white">
                      {entry.composite_score}
                    </div>
                    <div className="text-xs text-slate-400">score</div>
                  </div>
                </div>

                {/* Score bar */}
                <div className="mt-3 w-full bg-white/10 rounded-full h-1.5">
                  <div
                    className={`h-1.5 rounded-full transition-all ${entry.rank <= 3 ? "bg-yellow-500" : "bg-blue-500"}`}
                    style={{ width: `${Math.min(entry.composite_score, 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}