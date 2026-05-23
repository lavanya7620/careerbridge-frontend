import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import API from "../utils/api"

export default function OnboardingWizard() {
  const navigate = useNavigate()
  const [status, setStatus] = useState(null)
  const [dismissed, setDismissed] = useState(
    localStorage.getItem("onboarding_dismissed") === "true"
  )

  useEffect(() => {
    API.get("/profile/onboarding-status").then(res => {
      setStatus(res.data)
    })
  }, [])

  const dismiss = () => {
    localStorage.setItem("onboarding_dismissed", "true")
    setDismissed(true)
  }

  if (dismissed || !status || status.is_complete) return null

  const stepPaths = {
    profile: "/student/profile",
    skills: "/student/profile",
    education: "/student/profile",
    resume: "/student/resume",
    apply: "/student/jobs"
  }

  return (
    <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-5 mb-6">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="font-semibold text-blue-400">
            🚀 Complete your profile — {status.percent}% done
          </h3>
          <p className="text-slate-400 text-sm mt-0.5">
            Complete your profile to get better AI job matches
          </p>
        </div>
        <button onClick={dismiss}
          className="text-slate-500 hover:text-slate-300 transition text-xl">
          ×
        </button>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-white/10 rounded-full h-2 mb-4">
        <div className="bg-blue-500 h-2 rounded-full transition-all"
          style={{ width: `${status.percent}%` }} />
      </div>

      {/* Steps */}
      <div className="space-y-2">
        {status.steps.map(step => (
          <div key={step.id}
            className={`flex items-center justify-between p-3 rounded-xl transition
              ${step.done ? "bg-green-500/10" : "bg-white/5 cursor-pointer hover:bg-white/10"}`}
            onClick={() => !step.done && navigate(stepPaths[step.id])}>
            <div className="flex items-center gap-3">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
                ${step.done
                  ? "bg-green-500 text-white"
                  : "bg-white/10 text-slate-400"}`}>
                {step.done ? "✓" : "○"}
              </div>
              <div>
                <p className={`text-sm font-medium ${step.done ? "text-green-400 line-through opacity-60" : "text-white"}`}>
                  {step.label}
                </p>
                <p className="text-xs text-slate-400">{step.description}</p>
              </div>
            </div>
            {!step.done && (
              <span className="text-blue-400 text-xs">Start →</span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}