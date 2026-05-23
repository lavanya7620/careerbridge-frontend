import { useEffect, useState } from "react"
import Sidebar from "../../components/Sidebar"
import API from "../../utils/api"
import toast from "react-hot-toast"

const SKILL_SUGGESTIONS = [
  "Python", "JavaScript", "React", "Node.js", "FastAPI", "Django",
  "PostgreSQL", "MongoDB", "Docker", "AWS", "Git", "TypeScript",
  "Machine Learning", "Flutter", "Java", "Spring Boot", "C++", "SQL"
]

export default function Profile() {
  const [profile, setProfile] = useState(null)
  const [form, setForm] = useState({
    bio: "", location: "", phone: "", linkedin: "", github: "",
    skills: [], education: [], experience: [], projects: []
  })
  const [skillInput, setSkillInput] = useState("")
  const [saving, setSaving] = useState(false)
  const [tab, setTab] = useState("basic")

  useEffect(() => {
    API.get("/profile/").then(res => {
      setProfile(res.data)
      setForm({
        bio: res.data.bio || "",
        location: res.data.location || "",
        phone: res.data.phone || "",
        linkedin: res.data.linkedin || "",
        github: res.data.github || "",
        skills: res.data.skills || [],
        education: res.data.education || [],
        experience: res.data.experience || [],
        projects: res.data.projects || []
      })
    })
  }, [])

  const save = async () => {
    setSaving(true)
    try {
      await API.put("/profile/", form)
      toast.success("Profile saved!")
    } catch (err) {
      toast.error("Failed to save")
    } finally {
      setSaving(false)
    }
  }

  const addSkill = (s) => {
    const skill = s.trim()
    if (skill && !form.skills.includes(skill))
      setForm({ ...form, skills: [...form.skills, skill] })
    setSkillInput("")
  }

  const removeSkill = (s) =>
    setForm({ ...form, skills: form.skills.filter(x => x !== s) })

  const addEducation = () =>
    setForm({
      ...form,
      education: [...form.education,
        { degree: "", college: "", year: "", cgpa: "" }]
    })

  const updateEdu = (i, field, val) => {
    const edu = [...form.education]
    edu[i][field] = val
    setForm({ ...form, education: edu })
  }

  const addExperience = () =>
    setForm({
      ...form,
      experience: [...form.experience,
        { company: "", role: "", duration: "", description: "" }]
    })

  const updateExp = (i, field, val) => {
    const exp = [...form.experience]
    exp[i][field] = val
    setForm({ ...form, experience: exp })
  }

  const addProject = () =>
    setForm({
      ...form,
      projects: [...form.projects,
        { title: "", description: "", tech_stack: "", link: "" }]
    })

  const updateProj = (i, field, val) => {
    const proj = [...form.projects]
    proj[i][field] = val
    setForm({ ...form, projects: proj })
  }

  const tabs = [
    { id: "basic", label: "Basic Info" },
    { id: "skills", label: "Skills" },
    { id: "education", label: "Education" },
    { id: "experience", label: "Experience" },
    { id: "projects", label: "Projects" },
  ]

  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-bold">My Profile</h2>
            <p className="text-slate-400 mt-1">Keep your profile updated for better job matches</p>
          </div>
          <button onClick={save} disabled={saving}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-medium transition disabled:opacity-60">
            {saving ? "Saving..." : "💾 Save Profile"}
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 bg-white/5 p-1 rounded-xl w-fit">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition
                ${tab === t.id
                  ? "bg-blue-600 text-white"
                  : "text-slate-400 hover:text-white"}`}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Basic Info */}
        {tab === "basic" && (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-5 max-w-2xl">
            {[
              { label: "Bio", key: "bio", placeholder: "Tell recruiters about yourself...", multi: true },
              { label: "Location", key: "location", placeholder: "e.g. Pune, Maharashtra" },
              { label: "Phone", key: "phone", placeholder: "Your phone number" },
              { label: "LinkedIn", key: "linkedin", placeholder: "https://linkedin.com/in/yourname" },
              { label: "GitHub", key: "github", placeholder: "https://github.com/yourusername" },
            ].map(f => (
              <div key={f.key}>
                <label className="block text-sm text-slate-300 mb-2">{f.label}</label>
                {f.multi ? (
                  <textarea rows={3}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition resize-none text-sm"
                    placeholder={f.placeholder}
                    value={form[f.key]}
                    onChange={e => setForm({ ...form, [f.key]: e.target.value })} />
                ) : (
                  <input
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition text-sm"
                    placeholder={f.placeholder}
                    value={form[f.key]}
                    onChange={e => setForm({ ...form, [f.key]: e.target.value })} />
                )}
              </div>
            ))}
          </div>
        )}

        {/* Skills */}
        {tab === "skills" && (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 max-w-2xl">
            <div className="flex gap-2 mb-4">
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
            <p className="text-xs text-slate-400 mb-2">Quick add:</p>
            <div className="flex flex-wrap gap-2 mb-4">
              {SKILL_SUGGESTIONS.filter(s => !form.skills.includes(s)).map(s => (
                <button key={s} onClick={() => addSkill(s)}
                  className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs text-slate-400 hover:bg-blue-600/20 hover:text-blue-400 transition">
                  + {s}
                </button>
              ))}
            </div>

            {/* Added skills */}
            <p className="text-xs text-slate-400 mb-2">Your skills ({form.skills.length}):</p>
            <div className="flex flex-wrap gap-2">
              {form.skills.map(s => (
                <span key={s}
                  className="flex items-center gap-1 px-3 py-1 bg-blue-600/20 border border-blue-500/30 rounded-full text-sm text-blue-400">
                  {s}
                  <button onClick={() => removeSkill(s)}
                    className="ml-1 hover:text-red-400">×</button>
                </span>
              ))}
              {form.skills.length === 0 &&
                <p className="text-slate-500 text-sm">No skills added yet</p>}
            </div>
          </div>
        )}

        {/* Education */}
        {tab === "education" && (
          <div className="space-y-4 max-w-2xl">
            {form.education.map((edu, i) => (
              <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <div className="flex justify-between mb-4">
                  <p className="font-medium">Education {i + 1}</p>
                  <button
                    onClick={() => setForm({ ...form, education: form.education.filter((_, j) => j !== i) })}
                    className="text-red-400 hover:text-red-300 text-sm">Remove</button>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: "Degree", key: "degree", placeholder: "e.g. B.Tech Computer Science" },
                    { label: "College/University", key: "college", placeholder: "e.g. MIT College of Engineering" },
                    { label: "Graduation Year", key: "year", placeholder: "e.g. 2025" },
                    { label: "CGPA / Percentage", key: "cgpa", placeholder: "e.g. 8.5 / 85%" },
                  ].map(f => (
                    <div key={f.key}>
                      <label className="block text-xs text-slate-400 mb-1">{f.label}</label>
                      <input
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 outline-none focus:border-blue-500 transition text-sm"
                        placeholder={f.placeholder}
                        value={edu[f.key] || ""}
                        onChange={e => updateEdu(i, f.key, e.target.value)} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <button onClick={addEducation}
              className="w-full py-3 border-2 border-dashed border-white/20 hover:border-blue-500/50 rounded-2xl text-slate-400 hover:text-blue-400 transition text-sm">
              + Add Education
            </button>
          </div>
        )}

        {/* Experience */}
        {tab === "experience" && (
          <div className="space-y-4 max-w-2xl">
            {form.experience.map((exp, i) => (
              <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <div className="flex justify-between mb-4">
                  <p className="font-medium">Experience {i + 1}</p>
                  <button
                    onClick={() => setForm({ ...form, experience: form.experience.filter((_, j) => j !== i) })}
                    className="text-red-400 hover:text-red-300 text-sm">Remove</button>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  {[
                    { label: "Company", key: "company", placeholder: "e.g. Google" },
                    { label: "Role", key: "role", placeholder: "e.g. Software Intern" },
                    { label: "Duration", key: "duration", placeholder: "e.g. Jun 2024 - Aug 2024" },
                  ].map(f => (
                    <div key={f.key}>
                      <label className="block text-xs text-slate-400 mb-1">{f.label}</label>
                      <input
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 outline-none focus:border-blue-500 transition text-sm"
                        placeholder={f.placeholder}
                        value={exp[f.key] || ""}
                        onChange={e => updateExp(i, f.key, e.target.value)} />
                    </div>
                  ))}
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Description</label>
                  <textarea rows={3}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 outline-none focus:border-blue-500 transition resize-none text-sm"
                    placeholder="What did you do? What did you achieve?"
                    value={exp.description || ""}
                    onChange={e => updateExp(i, "description", e.target.value)} />
                </div>
              </div>
            ))}
            <button onClick={addExperience}
              className="w-full py-3 border-2 border-dashed border-white/20 hover:border-blue-500/50 rounded-2xl text-slate-400 hover:text-blue-400 transition text-sm">
              + Add Experience
            </button>
          </div>
        )}

        {/* Projects */}
        {tab === "projects" && (
          <div className="space-y-4 max-w-2xl">
            {form.projects.map((proj, i) => (
              <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <div className="flex justify-between mb-4">
                  <p className="font-medium">Project {i + 1}</p>
                  <button
                    onClick={() => setForm({ ...form, projects: form.projects.filter((_, j) => j !== i) })}
                    className="text-red-400 hover:text-red-300 text-sm">Remove</button>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  {[
                    { label: "Project Title", key: "title", placeholder: "e.g. CareerBridge AI" },
                    { label: "Tech Stack", key: "tech_stack", placeholder: "e.g. React, FastAPI, PostgreSQL" },
                    { label: "Project Link", key: "link", placeholder: "https://github.com/..." },
                  ].map(f => (
                    <div key={f.key}>
                      <label className="block text-xs text-slate-400 mb-1">{f.label}</label>
                      <input
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 outline-none focus:border-blue-500 transition text-sm"
                        placeholder={f.placeholder}
                        value={proj[f.key] || ""}
                        onChange={e => updateProj(i, f.key, e.target.value)} />
                    </div>
                  ))}
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Description</label>
                  <textarea rows={3}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 outline-none focus:border-blue-500 transition resize-none text-sm"
                    placeholder="What does this project do? What problem does it solve?"
                    value={proj.description || ""}
                    onChange={e => updateProj(i, "description", e.target.value)} />
                </div>
              </div>
            ))}
            <button onClick={addProject}
              className="w-full py-3 border-2 border-dashed border-white/20 hover:border-blue-500/50 rounded-2xl text-slate-400 hover:text-blue-400 transition text-sm">
              + Add Project
            </button>
          </div>
        )}
      </main>
    </div>
  )
}