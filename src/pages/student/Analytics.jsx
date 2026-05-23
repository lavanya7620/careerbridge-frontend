import { useEffect, useState } from "react"
import Sidebar from "../../components/Sidebar"
import API from "../../utils/api"
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from "recharts"

const COLORS = ["#3B82F6","#8B5CF6","#10B981","#F59E0B","#EF4444","#EC4899"]

export default function Analytics() {
  const [skills, setSkills] = useState([])
  const [market, setMarket] = useState(null)
  const [salary, setSalary] = useState([])
  const [views, setViews] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      API.get("/analytics/skill-trends"),
      API.get("/analytics/market-demand"),
      API.get("/analytics/salary-insights"),
      API.get("/analytics/my-profile-views")
    ]).then(([s, m, sal, v]) => {
      setSkills(s.data)
      setMarket(m.data)
      setSalary(sal.data)
      setViews(v.data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="mb-8">
          <h2 className="text-3xl font-bold">Market Analytics</h2>
          <p className="text-slate-400 mt-1">
            Real-time insights from all jobs on the platform
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white/5 rounded-2xl p-6 animate-pulse h-64" />
            ))}
          </div>
        ) : (
          <>
            {/* Profile views + market overview */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {[
                { label: "Profile views (total)", value: views?.total_views || 0, icon: "👁️" },
                { label: "Views this week", value: views?.this_week || 0, icon: "📈" },
                { label: "Active jobs on platform", value: market?.total_active_jobs || 0, icon: "💼" },
                { label: "Skills tracked", value: skills.length, icon: "🛠" },
              ].map((s, i) => (
                <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-5">
                  <div className="text-2xl mb-2">{s.icon}</div>
                  <div className="text-2xl font-bold">{s.value}</div>
                  <div className="text-slate-400 text-xs mt-1">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Top demanded skills */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-6">
              <h3 className="font-semibold text-lg mb-2">
                Most Demanded Skills This Week
              </h3>
              <p className="text-slate-400 text-sm mb-4">
                Based on all active job postings — learn these to maximize matches
              </p>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={skills.slice(0, 10)}
                  margin={{ top: 4, right: 16, left: -16, bottom: 40 }}>
                  <XAxis dataKey="skill" stroke="#94a3b8" fontSize={11}
                    angle={-35} textAnchor="end" interval={0} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip
                    contentStyle={{ background: "#1e293b", border: "none", borderRadius: 8 }}
                    formatter={(v, n, p) => [`${p.payload.demand_percent}% of jobs`, "Demand"]} />
                  <Bar dataKey="demand_count" radius={[6,6,0,0]} fill="#3B82F6" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Jobs by type + level */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {/* By type */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <h3 className="font-semibold mb-4">Jobs by Type</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={market?.by_type || []}
                      dataKey="count" nameKey="type"
                      cx="50%" cy="50%" outerRadius={70}
                      label={({ type, percent }) =>
                        `${type} ${(percent*100).toFixed(0)}%`}>
                      {(market?.by_type || []).map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: "#1e293b", border: "none", borderRadius: 8 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* By level */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <h3 className="font-semibold mb-4">Jobs by Experience Level</h3>
                <div className="space-y-3">
                  {(market?.by_level || []).map((item, i) => (
                    <div key={i}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-slate-300 capitalize">{item.level}</span>
                        <span className="text-slate-400">{item.count} jobs ({item.percent}%)</span>
                      </div>
                      <div className="w-full bg-white/10 rounded-full h-2">
                        <div className="h-2 rounded-full transition-all"
                          style={{
                            width: `${item.percent}%`,
                            background: COLORS[i % COLORS.length]
                          }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Salary insights */}
            {salary.length > 0 && (
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <h3 className="font-semibold mb-2">Salary Insights by Job Type</h3>
                <p className="text-slate-400 text-sm mb-4">
                  Sample salary ranges from active job postings
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {salary.map((item, i) => (
                    <div key={i}
                      className="bg-white/5 border border-white/10 rounded-xl p-4">
                      <p className="text-xs text-slate-400 capitalize mb-2">
                        {item.job_type}
                      </p>
                      <p className="text-xs text-slate-400 mb-2">
                        {item.total_jobs} jobs posted
                      </p>
                      <div className="space-y-1">
                        {item.sample_salaries.slice(0, 3).map((s, j) => (
                          <p key={j}
                            className="text-xs text-green-400 font-medium">
                            {s}
                          </p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}