import { useState } from "react"
import { useNavigate } from "react-router-dom"
import Sidebar from "../../components/Sidebar"
import API from "../../utils/api"
import toast from "react-hot-toast"

const SKILL_SUGGESTIONS = [
  "Python", "JavaScript", "React", "Node.js", "FastAPI", "Django",
  "PostgreSQL", "MongoDB", "Docker", "AWS", "Git", "TypeScript",
  "Machine Learning", "TensorFlow", "Flutter", "Java", "Spring Boot"
]

export default function PostJob() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: "", description: "", required_skills: [],
    salary: "", location: "", job_type: "fulltime",
    experience_level: "fresher", auto_apply_threshold: 75
  })
  const [skillInput, setSkillInput] = useState("")
  const [loading, setLoading] = useState(false)

  const addSkill = (skill) => {
    const s = skill.trim()
    if (s && !form.required_skills.includes(s)) {
      setForm({ ...form, required_skills: [...form.required_skills, s] })
    }
    setSkillInput("")
  }

  const removeSkill = (skill) => {
    setForm({ ...form, required_skills: form.required_skills.filter(s => s !== skill) })
  }

  const handleSubmit = async () => {
    if (!form.title || !form.description || form.required_skills.length === 0) {
      toast.error("Fill in title, description and at least one skill")
      return
    }
    setLoading(true)
    try {
      await API.post("/jobs/", form)
      toast.success("Job posted successfully!")
      navigate("/hr/jobs")
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to post job")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto max-w-3xl">
        <div className="mb-8">
          <h2 className="text-3xl font-bold">Post a New Job</h2>
          <p className="text-slate-400 mt-1">AI will automatically match candidates to this role</p>
        </div>

        <div className="space-y-6">
          {/* Title */}
          <div>
            <label className="block text-sm text-slate-300 mb-2">Job Title *</label>
            <input className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition"
              placeholder="e.g. Full Stack Developer"
              value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm text-slate-300 mb-2">Job Description *</label>
            <textarea rows={5}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition resize-none"
              placeholder="Describe the role, responsibilities, and requirements..."
              value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>

          {/* Skills */}
          <div>
            <label className="block text-sm text-slate-300 mb-2">Required Skills *</label>
            <div className="flex gap-2 mb-3">
              <input
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition text-sm"
                placeholder="Type a skill and press Enter"
                value={skillInput}
                onChange={e => setSkillInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && addSkill(skillInput)} />
              <button onClick={() => addSkill(skillInput)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl text-sm transition">
                Add
              </button>
            </div>
            {/* Suggestions */}
            <div className="flex flex-wrap gap-2 mb-3">
              {SKILL_SUGGESTIONS.filter(s => !form.required_skills.includes(s)).slice(0, 8).map(s => (
                <button key={s} onClick={() => addSkill(s)}
                  className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs text-slate-400 hover:bg-blue-600/20 hover:text-blue-400 hover:border-blue-500/30 transition">
                  + {s}
                </button>
              ))}
            </div>
            {/* Selected skills */}
            <div className="flex flex-wrap gap-2">
              {form.required_skills.map(s => (
                <span key={s} className="flex items-center gap-1 px-3 py-1 bg-blue-600/20 border border-blue-500/30 rounded-full text-sm text-blue-400">
                  {s}
                  <button onClick={() => removeSkill(s)} className="ml-1 hover:text-red-400">×</button>
                </span>
              ))}
            </div>
          </div>

          {/* Row: salary + location */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-300 mb-2">Salary Range</label>
              <input className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition"
                placeholder="e.g. ₹5-8 LPA"
                value={form.salary} onChange={e => setForm({ ...form, salary: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm text-slate-300 mb-2">Location</label>
              <input className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition"
                placeholder="e.g. Pune / Remote"
                value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} />
            </div>
          </div>

          {/* Row: job type + exp level */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-300 mb-2">Job Type</label>
              <select className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 outline-none"
                value={form.job_type} onChange={e => setForm({ ...form, job_type: e.target.value })}>
                <option value="fulltime">Full Time</option>
                <option value="parttime">Part Time</option>
                <option value="remote">Remote</option>
                <option value="internship">Internship</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-slate-300 mb-2">Experience Level</label>
              <select className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 outline-none"
                value={form.experience_level} onChange={e => setForm({ ...form, experience_level: e.target.value })}>
                <option value="fresher">Fresher</option>
                <option value="junior">Junior (1-2 yrs)</option>
                <option value="mid">Mid (3-5 yrs)</option>
                <option value="senior">Senior (5+ yrs)</option>
              </select>
            </div>
          </div>

          {/* Auto apply threshold */}
          <div>
            <label className="block text-sm text-slate-300 mb-2">
              Auto-apply threshold: <span className="text-blue-400 font-medium">{form.auto_apply_threshold}%</span>
            </label>
            <input type="range" min="50" max="95" step="5"
              className="w-full accent-blue-500"
              value={form.auto_apply_threshold}
              onChange={e => setForm({ ...form, auto_apply_threshold: Number(e.target.value) })} />
            <p className="text-xs text-slate-400 mt-1">
              Students with match above this % will be eligible for auto-apply
            </p>
          </div>

          <button onClick={handleSubmit} disabled={loading}
            className="w-full py-4 bg-blue-600 hover:bg-blue-500 rounded-xl font-semibold text-lg transition disabled:opacity-60">
            {loading ? "Posting..." : "🚀 Post Job"}
          </button>
        </div>
      </main>
    </div>
  )
}