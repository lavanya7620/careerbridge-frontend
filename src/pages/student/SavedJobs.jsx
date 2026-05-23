import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import Sidebar from "../../components/Sidebar"
import API from "../../utils/api"
import toast from "react-hot-toast"

const typeColors = {
  fulltime: "bg-blue-500/20 text-blue-400",
  parttime: "bg-purple-500/20 text-purple-400",
  remote: "bg-green-500/20 text-green-400",
  internship: "bg-yellow-500/20 text-yellow-400"
}

export default function SavedJobs() {
  const navigate = useNavigate()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    API.get("/saved-jobs/").then(res => {
      setJobs(res.data)
      setLoading(false)
    })
  }, [])

  const unsave = async (jobId) => {
    try {
      await API.post(`/saved-jobs/${jobId}`)
      setJobs(j => j.filter(x => x.job_id !== jobId))
      toast.success("Job removed from saved")
    } catch {
      toast.error("Failed")
    }
  }

  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="mb-8">
          <h2 className="text-3xl font-bold">Saved Jobs</h2>
          <p className="text-slate-400 mt-1">Jobs you bookmarked for later</p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white/5 rounded-2xl p-6 animate-pulse h-32" />
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <div className="text-5xl mb-4">🔖</div>
            <p className="text-lg mb-4">No saved jobs yet</p>
            <button onClick={() => navigate("/student/jobs")}
              className="px-6 py-3 bg-blue-600 rounded-xl hover:bg-blue-500 transition">
              Browse Jobs
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {jobs.map(job => (
              <div key={job.job_id}
                className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition">
                <div className="flex justify-between items-start">
                  <div className="flex-1 cursor-pointer"
                    onClick={() => navigate(`/student/jobs/${job.job_id}`)}>
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-xl bg-blue-600/20 flex items-center justify-center font-bold text-blue-400">
                        {job.company_name?.[0]}
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">{job.title}</h3>
                        <p className="text-slate-400 text-sm">{job.company_name}</p>
                      </div>
                    </div>
                    <div className="flex gap-3 text-sm text-slate-400 mb-3">
                      {job.location && <span>📍 {job.location}</span>}
                      {job.salary && <span className="text-green-400">💰 {job.salary}</span>}
                      <span className={`px-2 py-0.5 rounded-full text-xs ${typeColors[job.job_type]}`}>
                        {job.job_type}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {job.required_skills?.slice(0, 5).map(s => (
                        <span key={s} className="px-2 py-0.5 bg-white/10 rounded text-xs text-slate-300">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="ml-4 flex flex-col gap-2 shrink-0">
                    <button
                      onClick={() => navigate(`/student/jobs/${job.job_id}`)}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl text-sm transition">
                      Apply Now
                    </button>
                    <button
                      onClick={() => unsave(job.job_id)}
                      className="px-4 py-2 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-sm hover:bg-red-500/30 transition">
                      🗑 Remove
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