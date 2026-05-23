import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import Sidebar from "../../components/Sidebar"
import API from "../../utils/api"
import toast from "react-hot-toast"
import CoverLetterModal from "../../components/CoverLetterModal"

export default function JobDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [job, setJob] = useState(null)
  const [applying, setApplying] = useState(false)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showCoverLetter, setShowCoverLetter] = useState(false)

  useEffect(() => {
    API.get(`/jobs/${id}`).then(res => {
      setJob(res.data)
      setLoading(false)
    })
  }, [id])

  const handleApply = async () => {
    setApplying(true)
    try {
      const res = await API.post(`/applications/apply/${id}`)
      setResult(res.data)
      toast.success("Application submitted!")
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to apply")
    } finally {
      setApplying(false)
    }
  }

  const scoreColor = (score) => {
    if (score >= 75) return "text-green-400"
    if (score >= 55) return "text-yellow-400"
    return "text-red-400"
  }

  const scoreBg = (score) => {
    if (score >= 75) return "bg-green-500"
    if (score >= 55) return "bg-yellow-500"
    return "bg-red-500"
  }

  if (loading) return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <Sidebar />
      <main className="flex-1 p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-10 bg-white/5 rounded-xl w-1/2" />
          <div className="h-64 bg-white/5 rounded-2xl" />
        </div>
      </main>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto max-w-4xl">

        {/* Back */}
        <button onClick={() => navigate("/student/jobs")}
          className="text-slate-400 hover:text-white mb-6 flex items-center gap-2 text-sm transition">
          ← Back to Jobs
        </button>

        {/* Job Header */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-6">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-blue-600/20 flex items-center justify-center text-2xl font-bold text-blue-400">
                {job?.company_name?.[0]}
              </div>
              <div>
                <h1 className="text-2xl font-bold">{job?.title}</h1>
                <p className="text-slate-400">{job?.company_name}</p>
                <div className="flex gap-3 mt-2 text-sm text-slate-400">
                  {job?.location && <span>📍 {job.location}</span>}
                  {job?.salary && (
                    <span className="text-green-400">💰 {job.salary}</span>
                  )}
                  <span className="capitalize">⏱ {job?.job_type}</span>
                  <span className="capitalize">🎓 {job?.experience_level}</span>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col gap-3 ml-4 shrink-0">
              {/* Cover letter button — always visible */}
              <button
                onClick={() => setShowCoverLetter(true)}
                className="px-5 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl font-medium transition text-sm flex items-center gap-2">
                ✉️ Cover Letter
              </button>

              {/* Apply button — hidden after applying */}
              {!result && (
                <button
                  onClick={handleApply}
                  disabled={applying}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 rounded-xl font-semibold transition disabled:opacity-60 text-sm">
                  {applying ? "Analyzing..." : "⚡ Apply Now"}
                </button>
              )}

              {/* Already applied badge */}
              {result && (
                <div className="px-5 py-2.5 bg-green-500/20 border border-green-500/30 rounded-xl text-green-400 text-sm text-center font-medium">
                  ✅ Applied
                </div>
              )}
            </div>
          </div>
        </div>

        {/* AI Match Result */}
        {result && (
          <div className="bg-white/5 border border-blue-500/30 rounded-2xl p-6 mb-6">
            <h3 className="font-semibold text-lg mb-4 text-blue-400">
              🧠 AI Match Analysis
            </h3>

            {/* Score */}
            <div className="flex items-center gap-4 mb-6">
              <div className={`text-5xl font-bold ${scoreColor(result.match_score)}`}>
                {result.match_score?.toFixed(0)}%
              </div>
              <div className="flex-1">
                <div className="w-full bg-white/10 rounded-full h-3 mb-2">
                  <div
                    className={`${scoreBg(result.match_score)} h-3 rounded-full transition-all`}
                    style={{ width: `${result.match_score}%` }}
                  />
                </div>
                <p className="text-slate-300 text-sm">{result.explanation}</p>
              </div>
            </div>

            {/* Skills breakdown */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-sm text-green-400 font-medium mb-2">
                  ✅ Matched Skills ({result.matched_skills?.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {result.matched_skills?.map(s => (
                    <span key={s}
                      className="px-3 py-1 bg-green-500/20 border border-green-500/30 rounded-full text-xs text-green-400">
                      {s}
                    </span>
                  ))}
                  {result.matched_skills?.length === 0 && (
                    <p className="text-slate-500 text-xs">No skills matched</p>
                  )}
                </div>
              </div>
              <div>
                <p className="text-sm text-red-400 font-medium mb-2">
                  ❌ Missing Skills ({result.missing_skills?.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {result.missing_skills?.map(s => (
                    <span key={s}
                      className="px-3 py-1 bg-red-500/20 border border-red-500/30 rounded-full text-xs text-red-400">
                      {s}
                    </span>
                  ))}
                  {result.missing_skills?.length === 0 && (
                    <p className="text-green-400 text-xs">All skills matched! 🎉</p>
                  )}
                </div>
              </div>
            </div>

            {/* Skill gap link */}
            {result.missing_skills?.length > 0 && (
              <button
                onClick={() => navigate("/student/skills")}
                className="text-sm text-blue-400 hover:underline">
                View learning roadmap for missing skills →
              </button>
            )}

            {/* Cover letter suggestion after applying */}
            <div className="mt-4 p-3 bg-purple-500/5 border border-purple-500/20 rounded-xl flex items-center justify-between">
              <p className="text-sm text-slate-300">
                ✉️ Want to stand out? Generate a personalized cover letter
              </p>
              <button
                onClick={() => setShowCoverLetter(true)}
                className="px-4 py-2 bg-purple-600/30 border border-purple-500/30 text-purple-400 rounded-lg text-xs hover:bg-purple-600/50 transition shrink-0 ml-3">
                Generate
              </button>
            </div>
          </div>
        )}

        {/* Job Description */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-6">
          <h3 className="font-semibold text-lg mb-4">Job Description</h3>
          <p className="text-slate-300 leading-relaxed whitespace-pre-line">
            {job?.description}
          </p>
        </div>

        {/* Required Skills */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-6">
          <h3 className="font-semibold text-lg mb-4">Required Skills</h3>
          <div className="flex flex-wrap gap-2">
            {job?.required_skills?.map(s => (
              <span key={s}
                className="px-3 py-2 bg-white/10 border border-white/10 rounded-xl text-sm">
                {s}
              </span>
            ))}
          </div>
        </div>

        {/* Job Details */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
          <h3 className="font-semibold text-lg mb-4">Job Details</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            {[
              { label: "Job Type", value: job?.job_type, icon: "⏱" },
              { label: "Experience Level", value: job?.experience_level, icon: "🎓" },
              { label: "Location", value: job?.location || "Not specified", icon: "📍" },
              { label: "Salary", value: job?.salary || "Not disclosed", icon: "💰" },
            ].map((d, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
                <span className="text-xl">{d.icon}</span>
                <div>
                  <p className="text-slate-400 text-xs">{d.label}</p>
                  <p className="font-medium capitalize">{d.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </main>

      {/* Cover Letter Modal */}
      {showCoverLetter && (
        <CoverLetterModal
          jobId={id}
          jobTitle={job?.title}
          onClose={() => setShowCoverLetter(false)}
        />
      )}
    </div>
  )
}