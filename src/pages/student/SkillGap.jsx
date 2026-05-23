import { useEffect, useState } from "react"
import Sidebar from "../../components/Sidebar"
import API from "../../utils/api"

export default function SkillGap() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    API.get("/applications/skill-gap").then(res => {
      setData(res.data)
      setLoading(false)
    })
  }, [])

  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="mb-8">
          <h2 className="text-3xl font-bold">Skill Gap Analysis</h2>
          <p className="text-slate-400 mt-1">Skills you need to learn based on your applications</p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white/5 rounded-2xl p-6 animate-pulse h-40" />
            ))}
          </div>
        ) : !data || data.missing_skills.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <div className="text-5xl mb-4">🎉</div>
            <p className="text-lg">No skill gaps found! Apply to more jobs to get insights.</p>
          </div>
        ) : (
          <>
            {/* Most needed skills */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-6">
              <h3 className="font-semibold text-lg mb-4">Most Needed Skills</h3>
              <div className="space-y-3">
                {data.missing_skills.slice(0, 8).map(skill => {
                  const freq = data.skill_frequency[skill]
                  const maxFreq = Math.max(...Object.values(data.skill_frequency))
                  const width = (freq / maxFreq) * 100
                  return (
                    <div key={skill}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-slate-300">{skill}</span>
                        <span className="text-slate-400">
                          Needed in {freq} job{freq > 1 ? "s" : ""}
                        </span>
                      </div>
                      <div className="w-full bg-white/10 rounded-full h-2">
                        <div className="bg-blue-500 h-2 rounded-full transition-all"
                          style={{ width: `${width}%` }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Learning Roadmap */}
            <h3 className="font-semibold text-xl mb-4">📚 Learning Roadmap</h3>
            <div className="space-y-4">
              {data.roadmap.map((item, i) => (
                <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-sm font-bold">
                      {i + 1}
                    </div>
                    <h4 className="font-semibold text-lg">{item.skill}</h4>
                    <span className={`px-2 py-0.5 rounded-full text-xs ${
                      item.priority === "high"
                        ? "bg-red-500/20 text-red-400"
                        : "bg-yellow-500/20 text-yellow-400"
                    }`}>
                      {item.priority} priority
                    </span>
                  </div>
                  <div className="space-y-2">
                    {item.courses.map((course, j) => (
                      <a key={j} href={course.url} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-3 p-3 bg-white/5 hover:bg-white/10 rounded-xl transition group">
                        <span className="text-green-400 text-lg">🆓</span>
                        <span className="text-slate-300 group-hover:text-white transition text-sm">
                          {course.title}
                        </span>
                        <span className="ml-auto text-slate-500 group-hover:text-blue-400 transition text-xs">
                          Open →
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  )
}