import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import API from "../utils/api"
import toast from "react-hot-toast"

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [form, setForm] = useState({ email: "", password: "" })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await API.post("/auth/login", form)
      login({ name: res.data.name, role: res.data.role, id: res.data.user_id }, res.data.access_token)
      toast.success(`Welcome back, ${res.data.name}!`)
      navigate(res.data.role === "student" ? "/student/dashboard" :
               res.data.role === "hr" ? "/hr/dashboard" : "/admin/dashboard")
    } catch (err) {
      toast.error(err.response?.data?.detail || "Login failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center px-4">
      <div className="bg-white/5 border border-white/10 rounded-2xl p-8 w-full max-w-md text-white">
        <h2 className="text-3xl font-bold mb-2">Welcome Back</h2>
        <p className="text-slate-400 mb-8">Sign in to CareerBridge AI</p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm mb-1 text-slate-300">Email</label>
            <input type="email" className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 outline-none focus:border-blue-500 transition"
              placeholder="you@email.com"
              value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
          </div>
          <div>
            <label className="block text-sm mb-1 text-slate-300">Password</label>
            <input type="password" className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 outline-none focus:border-blue-500 transition"
              placeholder="••••••••"
              value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
          </div>
          <button type="submit" disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 py-3 rounded-xl font-semibold text-lg transition disabled:opacity-60">
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="text-center text-slate-400 mt-6">
          Don't have an account? <Link to="/register" className="text-blue-400 hover:underline">Register</Link>
        </p>
      </div>
    </div>
  )
}