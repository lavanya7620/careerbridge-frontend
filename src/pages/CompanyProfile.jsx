import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import axios from "axios"
import API from "../utils/api"
import Sidebar from "../components/Sidebar"

const typeColors = {
  fulltime: "bg-blue-500/20 text-blue-400",
  parttime: "bg-purple-500/20 text-purple-400",
  remote: "bg-green-500/20 text-green-400",
  internship: "bg-yellow-500/20 text-yellow-400"
}

export default function CompanyProfile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [company, setCompany] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get(`http://localhost:8000/company/${id}`)
      .then(res => {
        setCompany(res.data)
        setLoading(false)
      })
  }, [id])

  const content = (
    <div className="flex-1 p-8 overflow-y-auto max-w-4xl">
      {loading ? (
        <div className="space-y-4 animate-pulse">
          <div className="h-32 bg-white/5 rounded-2xl" />
          <div className="h-64 bg-white/5 rounded-2xl" />
        </div>
      ) : !company ? (
        <div className="text-center py-20 text-slate-400">Company not found</div>
      ) : (
        <>
          {/* Company Header */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-8 mb-6">
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 rounded-2xl bg-blue-600/20 flex items-center justify-center text-3xl font-bold text-blue-400">
                {company.name?.[0]}
              </div>
              <div>
                <h2 className="text-3xl font-bold">{company.name}</h2>
                {company.website && (
                  <a href={company.website} target="_blank" rel="noreferrer"
                    className="text-blue-400 text-sm hover:underline mt-1 block">
                    🌐 {company.website}
                  </a>
                )}
                <p className="text-slate-400 mt-2">{company.description}</p>
              </div>
            </div>
          </div>

          {/* Active Jobs */}
          <h3 className="font-semibold text-xl mb-4">
            Open Positions ({company.jobs?.length || 0})
          </h3>
          {company.jobs?.length === 0 ? (
            <div className="text-center py-10 text-slate-400 bg-white/5 rounded-2xl">
              No open positions right now
            </div>
          ) : (
            <div className="space-y-4">
              {company.jobs?.map(job => (
                <div key={job.id}
                  className="bg-white/5 border border-white/10 rounded-2xl p-5 hover:bg-white/10 hover:border-blue-500/30 transition cursor-pointer"
                  onClick={() => user
                    ? navigate(`/student/jobs/${job.id}`)
                    : navigate("/register")}>
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-semibold text-lg mb-1">{job.title}</h4>
                      <div className="flex gap-3 text-sm text-slate-400 mb-3">
                        {job.location && <span>📍 {job.location}</span>}
                        {job.salary && <span className="text-green-400">💰 {job.salary}</span>}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {job.required_skills?.slice(0, 5).map(s => (
                          <span key={s}
                            className="px-2 py-0.5 bg-white/10 rounded text-xs text-slate-300">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs ${typeColors[job.job_type]}`}>
                        {job.job_type}
                      </span>
                      <button
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm transition">
                        {user ? "View & Apply" : "Sign up to Apply"}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )

  if (user) {
    return (
      <div className="flex min-h-screen bg-slate-950 text-white">
        <Sidebar />
        {content}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <nav className="flex justify-between items-center px-8 py-4 border-b border-white/10 bg-slate-900">
        <h1 className="text-xl font-bold text-blue-400 cursor-pointer"
          onClick={() => navigate("/")}>
          CareerBridge <span className="text-white">AI</span>
        </h1>
        <button onClick={() => navigate("/register")}
          className="px-4 py-2 bg-blue-600 rounded-lg text-sm hover:bg-blue-500 transition">
          Sign Up Free
        </button>
      </nav>
      <div className="max-w-4xl mx-auto">
        {content}
      </div>
    </div>
  )
}