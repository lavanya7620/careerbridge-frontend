import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import API from "../../utils/api"
import toast from "react-hot-toast"
import { useAuth } from "../../context/AuthContext"

export default function AdminDashboard() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [jobs, setJobs] = useState([])
  const [tab, setTab] = useState("overview")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      API.get("/admin/stats"),
      API.get("/admin/users"),
      API.get("/admin/jobs")
    ]).then(([s, u, j]) => {
      setStats(s.data)
      setUsers(u.data)
      setJobs(j.data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const toggleUser = async (id) => {
    try {
      const res = await API.put(`/admin/users/${id}/toggle`)
      setUsers(u => u.map(x =>
        x.id === id ? { ...x, is_active: res.data.is_active } : x
      ))
      toast.success(res.data.message)
    } catch { toast.error("Failed") }
  }

  const removeJob = async (id) => {
    try {
      await API.delete(`/admin/jobs/${id}`)
      setJobs(j => j.map(x => x.id === id ? { ...x, is_active: false } : x))
      toast.success("Job removed")
    } catch { toast.error("Failed") }
  }

  const roleColors = {
    student: "bg-blue-500/20 text-blue-400",
    hr: "bg-purple-500/20 text-purple-400",
    admin: "bg-red-500/20 text-red-400"
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Top Nav */}
      <nav className="flex justify-between items-center px-8 py-4 bg-slate-900 border-b border-white/10">
        <h1 className="text-xl font-bold text-blue-400">
          CareerBridge <span className="text-white">AI</span>
          <span className="ml-2 text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full">Admin</span>
        </h1>
        <button onClick={() => { logout(); navigate("/") }}
          className="px-4 py-2 text-sm text-slate-400 hover:text-red-400 transition">
          Logout
        </button>
      </nav>

      <div className="p-8">
        {/* Tabs */}
        <div className="flex gap-2 mb-8 bg-white/5 p-1 rounded-xl w-fit">
          {["overview", "users", "jobs"].map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-5 py-2 rounded-lg text-sm font-medium capitalize transition
                ${tab === t ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"}`}>
              {t}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white/5 rounded-2xl p-6 h-32 animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            {/* Overview Tab */}
            {tab === "overview" && stats && (
              <>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
                  {[
                    { label: "Total Users", value: stats.total_users, icon: "👥" },
                    { label: "Students", value: stats.students, icon: "🎓" },
                    { label: "HR Users", value: stats.hr_users, icon: "🏢" },
                    { label: "Active Jobs", value: stats.active_jobs, icon: "💼" },
                    { label: "Total Applications", value: stats.total_applications, icon: "📋" },
                    { label: "Shortlisted", value: stats.shortlisted, icon: "⭐" },
                    { label: "Offers Made", value: stats.offers, icon: "🎉" },
                    { label: "Total Jobs", value: stats.total_jobs, icon: "📁" },
                  ].map((s, i) => (
                    <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-6">
                      <div className="text-3xl mb-3">{s.icon}</div>
                      <div className="text-3xl font-bold mb-1">{s.value}</div>
                      <div className="text-slate-400 text-sm">{s.label}</div>
                    </div>
                  ))}
                </div>

                <div className="bg-blue-500/5 border border-blue-500/20 rounded-2xl p-6">
                  <h3 className="font-semibold text-blue-400 mb-2">Platform Health</h3>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-slate-400">Shortlist Rate</p>
                      <p className="text-2xl font-bold text-green-400">
                        {stats.total_applications > 0
                          ? ((stats.shortlisted / stats.total_applications) * 100).toFixed(1)
                          : 0}%
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400">Offer Rate</p>
                      <p className="text-2xl font-bold text-yellow-400">
                        {stats.total_applications > 0
                          ? ((stats.offers / stats.total_applications) * 100).toFixed(1)
                          : 0}%
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400">Avg Applications/Job</p>
                      <p className="text-2xl font-bold text-blue-400">
                        {stats.total_jobs > 0
                          ? (stats.total_applications / stats.total_jobs).toFixed(1)
                          : 0}
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Users Tab */}
            {tab === "users" && (
              <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-white/10 flex justify-between">
                  <h3 className="font-semibold">All Users ({users.length})</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/10 text-slate-400">
                        <th className="px-6 py-3 text-left">Name</th>
                        <th className="px-6 py-3 text-left">Email</th>
                        <th className="px-6 py-3 text-left">Role</th>
                        <th className="px-6 py-3 text-left">Joined</th>
                        <th className="px-6 py-3 text-left">Status</th>
                        <th className="px-6 py-3 text-left">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map(u => (
                        <tr key={u.id}
                          className="border-b border-white/5 hover:bg-white/5 transition">
                          <td className="px-6 py-4 font-medium">{u.name}</td>
                          <td className="px-6 py-4 text-slate-400">{u.email}</td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 rounded-full text-xs ${roleColors[u.role]}`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-slate-400">
                            {new Date(u.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 rounded-full text-xs ${
                              u.is_active
                                ? "bg-green-500/20 text-green-400"
                                : "bg-red-500/20 text-red-400"
                            }`}>
                              {u.is_active ? "Active" : "Banned"}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <button
                              onClick={() => toggleUser(u.id)}
                              className={`px-3 py-1 rounded-lg text-xs transition
                                ${u.is_active
                                  ? "bg-red-500/20 text-red-400 hover:bg-red-500/40"
                                  : "bg-green-500/20 text-green-400 hover:bg-green-500/40"}`}>
                              {u.is_active ? "Ban" : "Unban"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Jobs Tab */}
            {tab === "jobs" && (
              <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-white/10">
                  <h3 className="font-semibold">All Jobs ({jobs.length})</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/10 text-slate-400">
                        <th className="px-6 py-3 text-left">Job Title</th>
                        <th className="px-6 py-3 text-left">Company</th>
                        <th className="px-6 py-3 text-left">Type</th>
                        <th className="px-6 py-3 text-left">Applicants</th>
                        <th className="px-6 py-3 text-left">Status</th>
                        <th className="px-6 py-3 text-left">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {jobs.map(j => (
                        <tr key={j.id}
                          className="border-b border-white/5 hover:bg-white/5 transition">
                          <td className="px-6 py-4 font-medium">{j.title}</td>
                          <td className="px-6 py-4 text-slate-400">{j.company_name}</td>
                          <td className="px-6 py-4 capitalize text-slate-400">{j.job_type}</td>
                          <td className="px-6 py-4">👥 {j.applicant_count}</td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 rounded-full text-xs ${
                              j.is_active
                                ? "bg-green-500/20 text-green-400"
                                : "bg-red-500/20 text-red-400"
                            }`}>
                              {j.is_active ? "Active" : "Removed"}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            {j.is_active && (
                              <button onClick={() => removeJob(j.id)}
                                className="px-3 py-1 bg-red-500/20 text-red-400 hover:bg-red-500/40 rounded-lg text-xs transition">
                                Remove
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}