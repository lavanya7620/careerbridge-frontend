import { useState } from "react"
import API from "../utils/api"
import toast from "react-hot-toast"

export default function CoverLetterModal({ jobId, jobTitle, onClose }) {
  const [letter, setLetter] = useState("")
  const [loading, setLoading] = useState(false)
  const [generated, setGenerated] = useState(false)

  const generate = async () => {
    setLoading(true)
    try {
      const res = await API.get(`/applications/cover-letter/${jobId}`)
      setLetter(res.data.cover_letter)
      setGenerated(true)
    } catch (err) {
      toast.error("Failed to generate cover letter")
    } finally {
      setLoading(false)
    }
  }

  const copy = () => {
    navigator.clipboard.writeText(letter)
    toast.success("Copied to clipboard!")
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-white/10">
          <div>
            <h3 className="font-bold text-lg">AI Cover Letter</h3>
            <p className="text-slate-400 text-sm">{jobTitle}</p>
          </div>
          <button onClick={onClose}
            className="text-slate-400 hover:text-white text-2xl transition">×</button>
        </div>

        <div className="p-6">
          {!generated ? (
            <div className="text-center py-8">
              <div className="text-5xl mb-4">✉️</div>
              <p className="text-slate-400 mb-6">
                Generate a personalized cover letter based on your profile and this job
              </p>
              <button onClick={generate} disabled={loading}
                className="px-8 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-medium transition disabled:opacity-60">
                {loading ? "Generating..." : "Generate Cover Letter"}
              </button>
            </div>
          ) : (
            <>
              <textarea
                className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm text-slate-300 leading-relaxed resize-none outline-none focus:border-blue-500 transition"
                rows={16}
                value={letter}
                onChange={e => setLetter(e.target.value)} />
              <p className="text-xs text-slate-500 mt-2 mb-4">
                You can edit the letter before copying
              </p>
              <div className="flex gap-3">
                <button onClick={copy}
                  className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-medium transition">
                  Copy to Clipboard
                </button>
                <button onClick={() => setGenerated(false)}
                  className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-slate-400 hover:bg-white/10 transition text-sm">
                  Regenerate
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}