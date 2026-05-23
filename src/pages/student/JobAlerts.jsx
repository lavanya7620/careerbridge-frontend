import { useEffect, useState } from "react"
import Sidebar from "../../components/Sidebar"
import API from "../../utils/api"
import toast from "react-hot-toast"

const JOB_TYPES = ["fulltime", "parttime", "remote", "internship"]

export default function JobAlerts() {
  const [prefs, setPrefs] = useState({
    is_active: true,
    min_match_score: 70,
    job_types: [],
    keywords: []
  })
  const [keyInput, setKeyInput] = useState("")
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    API.get("/analytics/job-alert-preferences").then(res => {
      if (res.data) setPrefs({
        is_active: res.data.is_active ?? true,
        min_match_score: res.data.min_match_score ?? 70,
        job_types: res.data.job_types ?? [],
        keywords: res.data.keywords ?? []
      })
    })
  }, [])

  const save = async () => {
    setSaving(true)
    try {
      await API.put("/analytics/job-alert-preferences", prefs)
      toast.success("Alert preferences saved!")
    } catch {
      toast.error("Failed to save")
    } finally {
      setSaving(false)
    }
  }

  const toggleType = (t) => {
    setPrefs(p => ({
      ...p,
      job_types: p.job_types.includes(t)
        ? p.job_types.filter(x => x !== t)
        : [...p.job_types, t]
    }))
  }

  const addKeyword = () => {
    const k = keyInput.trim()
    if (k && !prefs.keywords.includes(k)) {
      setPrefs(p => ({ ...p, keywords: [...p.keywords, k] }))
    }
    setKeyInput("")
  }

  const removeKeyword = (k) => {
    setPrefs(p => ({ ...p, keywords: p.keywords.filter(x => x !== k) }))
  }

  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto max-w-2xl">
        <div className="mb-8">
          <h2 className="text-3xl font-bold">Job Alert Preferences</h2>
          <p className="text-slate-400 mt-1">
            Get emailed when new jobs match your preferences
          </p>
        </div>

        <div className="space-y-6">
          {/* Toggle */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold">Email alerts</p>
                <p className="text-slate-400 text-sm mt-0.5">
                  Receive email when new jobs match your criteria
                </p>
              </div>
              <button
                onClick={() => setPrefs(p => ({ ...p, is_active: !p.is_active }))}
                className={`w-12 h-6 rounded-full transition-colors relative
                  ${prefs.is_active ? "bg-blue-600" : "bg-white/20"}`}>
                <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform
                  ${prefs.is_active ? "translate-x-6" : "translate-x-0.5"}`} />
              </button>
            </div>
          </div>

          {prefs.is_active && (
            <>
              {/* Min match score */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <label className="block font-medium mb-1">
                  Minimum match score: <span className="text-blue-400">{prefs.min_match_score}%</span>
                </label>
                <p className="text-slate-400 text-sm mb-4">
                  Only alert me for jobs above this match threshold
                </p>
                <input type="range" min="50" max="95" step="5"
                  className="w-full accent-blue-500"
                  value={prefs.min_match_score}
                  onChange={e => setPrefs(p => ({
                    ...p, min_match_score: Number(e.target.value)
                  }))} />
                <div className="flex justify-between text-xs text-slate-400 mt-1">
                  <span>50% (more alerts)</span>
                  <span>95% (fewer alerts)</span>
                </div>
              </div>

              {/* Job types */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <p className="font-medium mb-1">Job types</p>
                <p className="text-slate-400 text-sm mb-4">
                  Leave empty to receive all types
                </p>
                <div className="flex flex-wrap gap-2">
                  {JOB_TYPES.map(t => (
                    <button key={t} onClick={() => toggleType(t)}
                      className={`px-4 py-2 rounded-xl text-sm capitalize transition
                        ${prefs.job_types.includes(t)
                          ? "bg-blue-600 text-white"
                          : "bg-white/5 text-slate-400 hover:bg-white/10"}`}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Keywords */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <p className="font-medium mb-1">Keywords</p>
                <p className="text-slate-400 text-sm mb-4">
                  Alert me for jobs containing these words in the title
                </p>
                <div className="flex gap-2 mb-3">
                  <input
                    className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2 outline-none focus:border-blue-500 transition text-sm"
                    placeholder="e.g. Python, React, Data..."
                    value={keyInput}
                    onChange={e => setKeyInput(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && addKeyword()} />
                  <button onClick={addKeyword}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl text-sm transition">
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {prefs.keywords.map(k => (
                    <span key={k}
                      className="flex items-center gap-1 px-3 py-1 bg-blue-600/20 border border-blue-500/30 rounded-full text-sm text-blue-400">
                      {k}
                      <button onClick={() => removeKeyword(k)}
                        className="hover:text-red-400 ml-1">×</button>
                    </span>
                  ))}
                  {prefs.keywords.length === 0 &&
                    <p className="text-slate-500 text-xs">No keywords added</p>}
                </div>
              </div>
            </>
          )}

          <button onClick={save} disabled={saving}
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-medium transition disabled:opacity-60">
            {saving ? "Saving..." : "💾 Save Preferences"}
          </button>
        </div>
      </main>
    </div>
  )
}