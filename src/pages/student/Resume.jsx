import { useEffect, useState, useRef } from "react"
import Sidebar from "../../components/Sidebar"
import API from "../../utils/api"
import toast from "react-hot-toast"

export default function Resume() {
  const [resumes, setResumes] = useState([])
  const [uploading, setUploading] = useState(false)
  const [latest, setLatest] = useState(null)
  const fileRef = useRef()

  const fetchResumes = async () => {
    const res = await API.get("/resume/my")
    setResumes(res.data)
    if (res.data.length > 0) setLatest(res.data[0])
  }

  useEffect(() => { fetchResumes() }, [])

  const handleUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (!file.name.endsWith(".pdf")) {
      toast.error("Only PDF files allowed")
      return
    }
    setUploading(true)
    const form = new FormData()
    form.append("file", file)
    try {
      const res = await API.post("/resume/upload", form, {
        headers: { "Content-Type": "multipart/form-data" }
      })
      toast.success("Resume analyzed!")
      setLatest(res.data)
      fetchResumes()
    } catch (err) {
      toast.error(err.response?.data?.detail || "Upload failed")
    } finally {
      setUploading(false)
    }
  }

  const scoreColor = (s) => {
    if (s >= 75) return "text-green-400"
    if (s >= 50) return "text-yellow-400"
    return "text-red-400"
  }

  const scoreBg = (s) => {
    if (s >= 75) return "bg-green-500"
    if (s >= 50) return "bg-yellow-500"
    return "bg-red-500"
  }

  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="mb-8">
          <h2 className="text-3xl font-bold">Resume Analyzer</h2>
          <p className="text-slate-400 mt-1">Upload your resume and get AI-powered feedback</p>
        </div>

        {/* Upload Area */}
        <div
          onClick={() => fileRef.current.click()}
          className="border-2 border-dashed border-white/20 hover:border-blue-500/50 rounded-2xl p-10 text-center cursor-pointer transition mb-8 hover:bg-white/5">
          <input ref={fileRef} type="file" accept=".pdf" className="hidden" onChange={handleUpload} />
          <div className="text-5xl mb-4">📄</div>
          {uploading ? (
            <div>
              <p className="text-blue-400 font-medium text-lg">Analyzing your resume...</p>
              <p className="text-slate-400 text-sm mt-1">BERT AI is reading your resume</p>
              <div className="mt-4 flex justify-center gap-1">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          ) : (
            <div>
              <p className="font-medium text-lg">Drop your PDF resume here</p>
              <p className="text-slate-400 text-sm mt-1">or click to browse</p>
            </div>
          )}
        </div>

        {/* Latest Analysis */}
        {latest && (
          <>
            <h3 className="font-semibold text-xl mb-4">Latest Analysis</h3>

            {/* Score Cards */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              {[
                { label: "Overall Score", value: latest.resume_score, icon: "⭐" },
                { label: "ATS Score", value: latest.ats_score, icon: "🤖" },
                { label: "Sentiment Score", value: latest.sentiment_score, icon: "💬" },
              ].map((item, i) => (
                <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center">
                  <div className="text-3xl mb-2">{item.icon}</div>
                  <div className={`text-4xl font-bold mb-1 ${scoreColor(item.value)}`}>
                    {item.value?.toFixed(0)}
                  </div>
                  <div className="text-slate-400 text-sm mb-3">{item.label}</div>
                  <div className="w-full bg-white/10 rounded-full h-2">
                    <div className={`${scoreBg(item.value)} h-2 rounded-full`}
                      style={{ width: `${item.value}%` }} />
                  </div>
                </div>
              ))}
            </div>

            {/* Parsed Info */}
            {latest.parsed_skills && (
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-6">
                <h4 className="font-semibold mb-3">🔍 Detected Skills</h4>
                <div className="flex flex-wrap gap-2">
                  {(latest.parsed_skills || []).map(s => (
                    <span key={s}
                      className="px-3 py-1 bg-blue-500/20 border border-blue-500/30 rounded-full text-sm text-blue-400">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Suggestions */}
            {latest.suggestions?.length > 0 && (
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-6">
                <h4 className="font-semibold mb-3">💡 Improvement Suggestions</h4>
                <div className="space-y-2">
                  {latest.suggestions.map((s, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 bg-yellow-500/5 border border-yellow-500/20 rounded-xl">
                      <span className="text-yellow-400 mt-0.5">⚠</span>
                      <p className="text-sm text-slate-300">{s}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* What these scores mean */}
            <div className="bg-blue-500/5 border border-blue-500/20 rounded-2xl p-6">
              <h4 className="font-semibold mb-3 text-blue-400">ℹ️ What do these scores mean?</h4>
              <div className="space-y-2 text-sm text-slate-300">
                <p><span className="text-white font-medium">Overall Score</span> — Combined quality of your resume</p>
                <p><span className="text-white font-medium">ATS Score</span> — How well your resume passes automated screening systems used by companies</p>
                <p><span className="text-white font-medium">Sentiment Score</span> — How confident and professional your language sounds</p>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  )
}