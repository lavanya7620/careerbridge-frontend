import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import axios from "axios"

const JOB_TYPES = ["all", "fulltime", "parttime", "remote", "internship"]

const typeColors = {
  fulltime: "bg-blue-500/20 text-blue-400",
  parttime: "bg-purple-500/20 text-purple-400",
  remote: "bg-green-500/20 text-green-400",
  internship: "bg-yellow-500/20 text-yellow-400"
}

export default function PublicJobs() {
  const navigate = useNavigate()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [jobType, setJobType] = useState("all")

  const fetchJobs = async () => {
    setLoading(true)
    try {
      const params = {}
      if (search) params.search = search
      if (jobType !== "all") params.job_type = jobType
      const res = await axios.get(
        "http://localhost:8000/jobs/public/all",
        { params }
      )
      setJobs(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchJobs() }, [jobType])

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Navbar */}
      <nav className="flex justify-between items-center px-8 py-4 border-b border-white/10 bg-slate-900">
        <h1 className="text-xl font-bold text-blue-400 cursor-pointer"
          onClick={() => navigate("/")}>
          CareerBridge <span className="text-white">AI</span>
        </h1>
        <div className="flex gap-3">
          <button onClick={() => navigate("/login")}
            className="px-4 py-2 border border-white/20 rounded-lg text-sm hover:bg-white/10 transition">
            Login
          </button>
          <button onClick={() => navigate("/register")}
            className="px-4 py-2 bg-blue-600 rounded-lg text-sm hover:bg-blue-500 transition">
            Sign Up Free
          </button>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="text-center mb-10">
          <h2 className="text-4xl font-bold mb-3">
            Find Your Dream Job
          </h2>
          <p className="text-slate-400 text-lg">
            Browse {jobs.length}+ opportunities — sign up free to apply with AI matching
          </p>
        </div>

        {/* Search + Filter */}
        <div className="flex flex-wrap gap-3 mb-8">
          <input
            className="flex-1 min-w-64 bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition text-sm"
            placeholder="🔍 Search jobs, skills, companies..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === "Enter" && fetchJobs()} />
          <div className="flex gap-2">
            {JOB_TYPES.map(t => (
              <button key={t} onClick={() => setJobType(t)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition capitalize
                  ${jobType === t
                    ? "bg-blue-600 text-white"
                    : "bg-white/5 text-slate-400 hover:bg-white/10"}`}>
                {t}
              </button>
            ))}
          </div>
          <button onClick={fetchJobs}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl text-sm font-medium transition">
            Search
          </button>
        </div>

        {/* CTA Banner */}
        <div className="bg-blue-600/10 border border-blue-500/20 rounded-2xl p-5 mb-8 flex justify-between items-center">
          <div>
            <p className="font-semibold text-blue-400">
              🧠 Get AI-powered job matching
            </p>
            <p className="text-slate-400 text-sm mt-0.5">
              Sign up free to see your match % for every job and get skill gap analysis
            </p>
          </div>
          <button onClick={() => navigate("/register")}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 rounded-xl text-sm font-medium transition shrink-0 ml-4">
            Get Started Free →
          </button>
        </div>

        {/* Job count */}
        <p className="text-slate-400 text-sm mb-4">{jobs.length} jobs found</p>

        {/* Jobs */}
        {loading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="bg-white/5 rounded-2xl p-6 animate-pulse h-36" />
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <div className="text-5xl mb-4">🔍</div>
            <p>No jobs found. Try different filters.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {jobs.map(job => (
              <div key={job.id}
                className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 hover:border-blue-500/30 transition">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-xl bg-blue-600/20 flex items-center justify-center font-bold text-blue-400">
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
                    <div className="flex flex-wrap gap-2">
                      {job.required_skills?.slice(0, 5).map(s => (
                        <span key={s}
                          className="px-2 py-0.5 bg-white/10 rounded-md text-xs text-slate-300">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="ml-4 text-right shrink-0 space-y-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium block ${typeColors[job.job_type] || "bg-white/10 text-slate-300"}`}>
                      {job.job_type}
                    </span>
                    {job.salary && (
                      <p className="text-green-400 text-sm font-medium">{job.salary}</p>
                    )}
                    {job.location && (
                      <p className="text-slate-400 text-xs">📍 {job.location}</p>
                    )}
                    <button onClick={() => navigate("/register")}
                      className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-medium transition">
                      Apply Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Bottom CTA */}
        <div className="text-center mt-12 py-10 border-t border-white/10">
          <h3 className="text-2xl font-bold mb-3">
            Ready to find your perfect match?
          </h3>
          <p className="text-slate-400 mb-6">
            Sign up free and let AI match you to the right jobs
          </p>
          <button onClick={() => navigate("/register")}
            className="px-8 py-4 bg-blue-600 hover:bg-blue-500 rounded-xl font-semibold text-lg transition">
            Create Free Account
          </button>
        </div>
      </div>
    </div>
  )
}