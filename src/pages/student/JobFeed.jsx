import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import Sidebar from "../../components/Sidebar"
import API from "../../utils/api"
import toast from "react-hot-toast"

const JOB_TYPES = ["All", "fulltime", "parttime", "remote", "internship"]
const EXP_LEVELS = ["All", "fresher", "junior", "mid", "senior"]

const typeColors = {
  fulltime: "bg-blue-500/20 text-blue-400",
  parttime: "bg-purple-500/20 text-purple-400",
  remote: "bg-green-500/20 text-green-400",
  internship: "bg-yellow-500/20 text-yellow-400"
}

export default function JobFeed() {
  const navigate = useNavigate()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [jobType, setJobType] = useState("All")
  const [expLevel, setExpLevel] = useState("All")
  const [savedIds, setSavedIds] = useState([])

  const fetchJobs = async () => {
    setLoading(true)
    try {
      const params = {}
      if (search) params.search = search
      if (jobType !== "All") params.job_type = jobType
      if (expLevel !== "All") params.experience_level = expLevel
      const res = await API.get("/jobs/", { params })
      setJobs(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchJobs()
    API.get("/saved-jobs/ids").then(res => setSavedIds(res.data)).catch(() => {})
  }, [jobType, expLevel])

  const toggleSave = async (e, jobId) => {
    e.stopPropagation()
    try {
      const res = await API.post(`/saved-jobs/${jobId}`)
      if (res.data.saved) {
        setSavedIds(ids => [...ids, jobId])
        toast.success("Job saved!")
      } else {
        setSavedIds(ids => ids.filter(id => id !== jobId))
        toast.success("Job unsaved")
      }
    } catch {
      toast.error("Failed to save job")
    }
  }

  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="mb-8">
          <h2 className="text-3xl font-bold">Job Feed</h2>
          <p className="text-slate-400 mt-1">Browse and apply to matching opportunities</p>
        </div>

        {/* Search + Filters */}
        <div className="flex flex-wrap gap-4 mb-8">
          <div className="flex-1 min-w-64">
            <input
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition text-sm"
              placeholder="🔍 Search jobs by title or keyword..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === "Enter" && fetchJobs()}
            />
          </div>
          <select
            className="bg-slate-800 border border-white/10 rounded-xl px-4 py-3 outline-none text-sm"
            value={jobType}
            onChange={e => setJobType(e.target.value)}>
            {JOB_TYPES.map(t => (
              <option key={t} value={t}>
                {t === "All" ? "All Types" : t.charAt(0).toUpperCase() + t.slice(1)}
              </option>
            ))}
          </select>
          <select
            className="bg-slate-800 border border-white/10 rounded-xl px-4 py-3 outline-none text-sm"
            value={expLevel}
            onChange={e => setExpLevel(e.target.value)}>
            {EXP_LEVELS.map(l => (
              <option key={l} value={l}>
                {l === "All" ? "All Levels" : l.charAt(0).toUpperCase() + l.slice(1)}
              </option>
            ))}
          </select>
          <button
            onClick={fetchJobs}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl text-sm font-medium transition">
            Search
          </button>
        </div>

        {/* Job Count */}
        <p className="text-slate-400 text-sm mb-4">{jobs.length} jobs found</p>

        {/* Job Cards */}
        {loading ? (
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white/5 rounded-2xl p-6 animate-pulse h-36" />
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <div className="text-5xl mb-4">🔍</div>
            <p className="text-lg">No jobs found. Try different filters.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {jobs.map(job => (
              <div
                key={job.id}
                className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 hover:border-blue-500/30 transition cursor-pointer"
                onClick={() => navigate(`/student/jobs/${job.id}`)}>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-xl bg-blue-600/20 flex items-center justify-center text-lg font-bold text-blue-400">
                        {job.company_name?.[0]}
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">{job.title}</h3>
                        <p className="text-slate-400 text-sm">{job.company_name}</p>
                      </div>
                    </div>
                    <p className="text-slate-400 text-sm mb-3 line-clamp-2">
                      {job.description}
                    </p>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {job.required_skills?.slice(0, 5).map((skill, i) => (
                        <span
                          key={i}
                          className="px-2 py-1 bg-white/10 rounded-md text-xs text-slate-300">
                          {skill}
                        </span>
                      ))}
                      {job.required_skills?.length > 5 && (
                        <span className="px-2 py-1 bg-white/10 rounded-md text-xs text-slate-400">
                          +{job.required_skills.length - 5} more
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="ml-4 text-right shrink-0 flex flex-col gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${typeColors[job.job_type] || "bg-white/10 text-slate-300"}`}>
                      {job.job_type}
                    </span>
                    {job.salary && (
                      <p className="text-green-400 text-sm font-medium">{job.salary}</p>
                    )}
                    {job.location && (
                      <p className="text-slate-400 text-xs">📍 {job.location}</p>
                    )}
                    <button
                      onClick={(e) => toggleSave(e, job.id)}
                      className={`mt-1 px-3 py-1.5 rounded-lg text-xs transition border
                        ${savedIds.includes(job.id)
                          ? "bg-yellow-500/20 border-yellow-500/30 text-yellow-400"
                          : "bg-white/5 border-white/10 text-slate-400 hover:bg-white/10"}`}>
                      {savedIds.includes(job.id) ? "🔖 Saved" : "🔖 Save"}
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
