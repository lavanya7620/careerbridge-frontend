import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import Sidebar from "../../components/Sidebar"
import API from "../../utils/api"
import toast from "react-hot-toast"

export default function MyJobs() {
  const navigate = useNavigate()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    API.get("/jobs/hr/my-jobs").then(res => {
      setJobs(res.data)
      setLoading(false)
    })
  }, [])

  const removeJob = async (id) => {
    try {
      await API.delete(`/jobs/${id}`)
      setJobs(j => j.map(x => x.id === id ? { ...x, is_active: false } : x))
      toast.success("Job removed")
    } catch { toast.error("Failed to remove") }
  }

  const typeColors = {
    fulltime: "bg-blue-500/20 text-blue-400",
    parttime: "bg-purple-500/20 text-purple-400",
    remote: "bg-green-500/20 text-green-400",
    internship: "bg-yellow-500/20 text-yellow-400"
  }

  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold">My Jobs</h2>
            <p className="text-slate-400 mt-1">Manage your job postings</p>
          </div>
          <button onClick={() => navigate("/hr/post-job")}
            className="px-5 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-medium transition">
            + Post New Job
          </button>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white/5 rounded-2xl p-6 animate-pulse h-28" />
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <div className="text-5xl mb-4">💼</div>
            <p className="text-lg mb-4">No jobs posted yet</p>
            <button onClick={() => navigate("/hr/post-job")}
              className="px-6 py-3 bg-blue-600 rounded-xl hover:bg-blue-500 transition">
              Post your first job
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {jobs.map(job => (
              <div key={job.id}
                className={`bg-white/5 border rounded-2xl p-6 transition
                  ${job.is_active
                    ? "border-white/10 hover:bg-white/10"
                    : "border-red-500/20 opacity-60"}`}>
                <div className="flex justify-between items-center">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg">{job.title}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-xs ${typeColors[job.job_type]}`}>
                        {job.job_type}
                      </span>
                      {!job.is_active && (
                        <span className="px-2 py-0.5 rounded-full text-xs bg-red-500/20 text-red-400">
                          Removed
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-slate-400">
                      {job.location && <span>📍 {job.location}</span>}
                      <span>👥 {job.applicant_count} applicants</span>
                      <span>📅 {new Date(job.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {job.is_active && (
                    <div className="flex gap-3">
                      <button
                        onClick={() => navigate(`/hr/jobs/${job.id}/candidates`)}
                        className="px-4 py-2 bg-blue-600/20 border border-blue-500/30 text-blue-400 rounded-xl text-sm hover:bg-blue-600/40 transition">
                        View Candidates
                      </button>
                      <button
                        onClick={() => removeJob(job.id)}
                        className="px-4 py-2 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-sm hover:bg-red-500/30 transition">
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}