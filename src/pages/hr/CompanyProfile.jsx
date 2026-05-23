import { useEffect, useState } from "react"
import Sidebar from "../../components/Sidebar"
import API from "../../utils/api"
import toast from "react-hot-toast"

export default function HRCompanyProfile() {
  const [form, setForm] = useState({
    name: "", description: "", website: ""
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    API.get("/company/my").then(res => {
      if (res.data?.name) setForm({
        name: res.data.name || "",
        description: res.data.description || "",
        website: res.data.website || ""
      })
    })
  }, [])

  const save = async () => {
    if (!form.name) { toast.error("Company name required"); return }
    setSaving(true)
    try {
      await API.put("/company/my", form)
      toast.success("Company profile updated!")
    } catch (err) {
      toast.error("Failed to save")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto max-w-2xl">
        <div className="mb-8">
          <h2 className="text-3xl font-bold">Company Profile</h2>
          <p className="text-slate-400 mt-1">
            This is what candidates see when they view your company
          </p>
        </div>

        {/* Preview */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-8">
          <p className="text-xs text-slate-500 mb-3">Preview</p>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-600/20 flex items-center justify-center text-2xl font-bold text-blue-400">
              {form.name?.[0] || "?"}
            </div>
            <div>
              <p className="font-semibold text-lg">
                {form.name || "Your Company Name"}
              </p>
              {form.website && (
                <p className="text-blue-400 text-sm">{form.website}</p>
              )}
              <p className="text-slate-400 text-sm mt-1">
                {form.description || "Your company description..."}
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-5">
          <div>
            <label className="block text-sm text-slate-300 mb-2">
              Company Name *
            </label>
            <input
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition"
              placeholder="e.g. TechCorp India"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm text-slate-300 mb-2">
              Website
            </label>
            <input
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition"
              placeholder="https://yourcompany.com"
              value={form.website}
              onChange={e => setForm({ ...form, website: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm text-slate-300 mb-2">
              About the Company
            </label>
            <textarea rows={4}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition resize-none"
              placeholder="What does your company do? What's your culture like?"
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>
          <button onClick={save} disabled={saving}
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-medium transition disabled:opacity-60">
            {saving ? "Saving..." : "💾 Save Company Profile"}
          </button>
        </div>
      </main>
    </div>
  )
}