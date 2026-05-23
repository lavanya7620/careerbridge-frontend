import { useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import Sidebar from "../../components/Sidebar"
import API from "../../utils/api"
import toast from "react-hot-toast"

export default function ScheduleInterview() {
  const { appId } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    application_id: Number(appId),
    interview_date: "",
    interview_time: "",
    interview_mode: "online",
    meeting_link: "",
    notes: ""
  })
  const [saving, setSaving] = useState(false)

  const submit = async () => {
    if (!form.interview_date || !form.interview_time) {
      toast.error("Please set date and time")
      return
    }
    setSaving(true)
    try {
      await API.post("/interviews/schedule", form)
      toast.success("Interview scheduled! Email sent to candidate.")
      navigate(-1)
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to schedule")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto max-w-xl">
        <button onClick={() => navigate(-1)}
          className="text-slate-400 hover:text-white mb-6 flex items-center gap-2 text-sm transition">
          ← Back
        </button>

        <div className="mb-8">
          <h2 className="text-3xl font-bold">Schedule Interview</h2>
          <p className="text-slate-400 mt-1">
            The candidate will receive an email with all details automatically
          </p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-300 mb-2">
                Interview Date *
              </label>
              <input type="date"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition"
                value={form.interview_date}
                onChange={e => setForm({ ...form, interview_date: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm text-slate-300 mb-2">
                Interview Time *
              </label>
              <input type="time"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition"
                value={form.interview_time}
                onChange={e => setForm({ ...form, interview_time: e.target.value })} />
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-2">Mode</label>
            <select
              className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 outline-none"
              value={form.interview_mode}
              onChange={e => setForm({ ...form, interview_mode: e.target.value })}>
              <option value="online">Online (Video Call)</option>
              <option value="phone">Phone Call</option>
              <option value="in-person">In Person</option>
            </select>
          </div>

          {form.interview_mode === "online" && (
            <div>
              <label className="block text-sm text-slate-300 mb-2">
                Meeting Link
              </label>
              <input
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition"
                placeholder="https://meet.google.com/..."
                value={form.meeting_link}
                onChange={e => setForm({ ...form, meeting_link: e.target.value })} />
            </div>
          )}

          <div>
            <label className="block text-sm text-slate-300 mb-2">
              Notes for Candidate
            </label>
            <textarea rows={3}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition resize-none"
              placeholder="What to bring, what to prepare, dress code..."
              value={form.notes}
              onChange={e => setForm({ ...form, notes: e.target.value })} />
          </div>

          {/* Preview */}
          <div className="bg-blue-500/5 border border-blue-500/20 rounded-xl p-4">
            <p className="text-xs text-blue-400 font-medium mb-2">
              📧 An email will be sent to the candidate with:
            </p>
            <ul className="text-xs text-slate-400 space-y-1">
              <li>• Interview date, time and mode</li>
              <li>• Meeting link (if online)</li>
              <li>• Your notes</li>
              <li>• Link to their dashboard</li>
            </ul>
          </div>

          <button onClick={submit} disabled={saving}
            className="w-full py-4 bg-blue-600 hover:bg-blue-500 rounded-xl font-semibold transition disabled:opacity-60">
            {saving ? "Scheduling..." : "📅 Schedule Interview + Send Email"}
          </button>
        </div>
      </main>
    </div>
  )
}