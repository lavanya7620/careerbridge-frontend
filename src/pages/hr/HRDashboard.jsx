import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../../context/AuthContext"
import Sidebar from "../../components/Sidebar"
import API from "../../utils/api"
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"

export default function HRDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    API.get("/jobs/hr/my-jobs").then(res => {
      setJobs(res.data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const totalApplicants = jobs.reduce((a, j) => a + j.applicant_count, 0)
  const activeJobs = jobs.filter(j => j.is_active).length

  const chartData = jobs.slice(0, 6).map(j => ({
    name: j.title.length > 15 ? j.title.slice(0, 15) + "..." : j.title,
    applicants: j.applicant_count
  }))

  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="mb-8">
          <h2 className="text-3xl font-bold">
            HR Dashboard <span className="text-blue-400">👋</span>
          </h2>
          <p className="text-slate-400 mt-1">Manage your job postings and candidates</p>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          {[
            { label: "Active Jobs", value: activeJobs, icon: "💼", color: "blue" },
            { label: "Total Applicants", value: totalApplicants, icon: "👥", color: "purple" },
            { label: "Jobs Posted", value: jobs.length, icon: "📋", color: "green" },
          ].map((s, i) => (
            <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <div className="text-3xl mb-3">{s.icon}</div>
              <div className="text-3xl font-bold mb-1">{s.value}</div>
              <div className="text-slate-400 text-sm">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Chart */}
        {chartData.length > 0 && (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-8">
            <h3 className="font-semibold mb-4">Applicants per Job</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ background: "#1e293b", border: "none", borderRadius: 8 }} />
                <Bar dataKey="applicants" fill="#3B82F6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Jobs Table */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-lg">My Job Postings</h3>
            <button onClick={() => navigate("/hr/post-job")}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl text-sm transition">
              + Post New Job
            </button>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-14 bg-white/5 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
              <p className="mb-3">No jobs posted yet</p>
              <button onClick={() => navigate("/hr/post-job")}
                className="px-4 py-2 bg-blue-600 rounded-xl text-sm hover:bg-blue-500 transition">
                Post your first job
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {jobs.map(job => (
                <div key={job.id}
                  className="flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 rounded-xl transition">
                  <div>
                    <p className="font-medium">{job.title}</p>
                    <p className="text-sm text-slate-400 capitalize">
                      {job.job_type} · {job.location || "Remote"}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-slate-300">
                      👥 {job.applicant_count} applicants
                    </span>
                    <button
                      onClick={() => navigate(`/hr/jobs/${job.id}/candidates`)}
                      className="px-4 py-2 bg-blue-600/20 border border-blue-500/30 text-blue-400 rounded-lg text-sm hover:bg-blue-600/40 transition">
                      View Candidates
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}