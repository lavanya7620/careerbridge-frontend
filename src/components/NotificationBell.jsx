import { useEffect, useState, useRef } from "react"
import { useWSContext } from "../context/WebSocketContext"
import API from "../utils/api"

export default function NotificationBell() {
  const { isConnected, unreadCount, setUnreadCount } = useWSContext()
  const [notifs, setNotifs] = useState([])
  const [open, setOpen] = useState(false)
  const ref = useRef()

  const fetchNotifs = async () => {
    try {
      const res = await API.get("/notifications/")
      setNotifs(res.data)
    } catch (err) {}
  }

  // Fetch on mount only
  useEffect(() => {
    fetchNotifs()
  }, [])

  // Refetch when bell opens
  useEffect(() => {
    if (open) fetchNotifs()
  }, [open])

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [])

  const markAllRead = async () => {
    await API.put("/notifications/read-all")
    setUnreadCount(0)
    setNotifs(n => n.map(x => ({ ...x, is_read: true })))
  }

  const typeIcon = { match: "🎯", status: "📋", info: "💬", alert: "⚠️" }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-xl hover:bg-white/10 transition">
        <span className="text-xl">🔔</span>
        <span className={`absolute bottom-1 right-1 w-2 h-2 rounded-full border border-slate-900
          ${isConnected ? "bg-green-400" : "bg-slate-500"}`} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center font-bold">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 w-80 bg-slate-800 border border-white/10 rounded-2xl shadow-2xl z-50">
          <div className="flex justify-between items-center px-4 py-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm">Notifications</span>
              <span className={`text-xs px-2 py-0.5 rounded-full
                ${isConnected
                  ? "bg-green-500/20 text-green-400"
                  : "bg-slate-500/20 text-slate-400"}`}>
                {isConnected ? "● Live" : "○ Offline"}
              </span>
            </div>
            {unreadCount > 0 && (
              <button onClick={markAllRead}
                className="text-xs text-blue-400 hover:underline">
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {notifs.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-sm">
                No notifications yet
              </div>
            ) : notifs.map(n => (
              <div key={n.id}
                className={`px-4 py-3 border-b border-white/5 hover:bg-white/5 transition
                  ${!n.is_read ? "bg-blue-500/5" : ""}`}>
                <div className="flex items-start gap-3">
                  <span className="text-lg mt-0.5">{typeIcon[n.type] || "ℹ️"}</span>
                  <div className="flex-1">
                    <p className={`text-sm ${!n.is_read ? "text-white" : "text-slate-300"}`}>
                      {n.message}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {new Date(n.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  {!n.is_read && (
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 shrink-0" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}