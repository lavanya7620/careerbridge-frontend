import { useNavigate } from "react-router-dom"

export default function Landing() {
  const navigate = useNavigate()
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white">
      {/* Navbar */}
      <nav className="flex justify-between items-center px-10 py-5 border-b border-white/10">
        <h1 className="text-2xl font-bold text-blue-400">CareerBridge <span className="text-white">AI</span></h1>
        <div className="flex gap-4">
          <button onClick={() => navigate("/login")}
            className="px-5 py-2 rounded-lg border border-white/20 hover:bg-white/10 transition">
            Login
          </button>
          <button onClick={() => navigate("/register")}
            className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 transition font-medium">
            Get Started
          </button>
          <button onClick={() => navigate("/jobs")}
            className="px-5 py-2 rounded-lg border border-white/20 hover:bg-white/10 transition">
            Browse Jobs
          </button>
        </div>
      </nav>

      {/* Hero */}
      <div className="flex flex-col items-center justify-center text-center px-6 py-28">
        <span className="text-sm bg-blue-600/20 text-blue-400 px-4 py-1 rounded-full mb-6 border border-blue-500/30">
          AI-Powered Career Platform
        </span>
        <h2 className="text-5xl font-bold leading-tight max-w-3xl mb-6">
          Find Jobs That <span className="text-blue-400">Actually Match</span> Your Skills
        </h2>
        <p className="text-slate-400 max-w-xl text-lg mb-10">
          CareerBridge AI analyzes your resume, matches you with the right jobs using BERT AI,
          and tells you exactly what skills you need to grow.
        </p>
        <div className="flex gap-4">
          <button onClick={() => navigate("/register")}
            className="px-8 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-semibold text-lg transition">
            Start for Free
          </button>
          <button onClick={() => navigate("/login")}
            className="px-8 py-3 border border-white/20 hover:bg-white/10 rounded-xl font-semibold text-lg transition">
            Sign In
          </button>
        </div>
      </div>

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 px-16 pb-20">
        {[
          { icon: "🧠", title: "AI Job Matching", desc: "BERT-powered matching shows your fit % for every job" },
          { icon: "📄", title: "Resume Analysis", desc: "Get ATS score, sentiment score, and improvement tips" },
          { icon: "📈", title: "Skill Gap Insights", desc: "Know exactly what to learn to land your dream job" }
        ].map((f, i) => (
          <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition">
            <div className="text-4xl mb-4">{f.icon}</div>
            <h3 className="text-xl font-semibold mb-2">{f.title}</h3>
            <p className="text-slate-400">{f.desc}</p>
          </div>
        ))}
      </div>
    </div> 
  )
}