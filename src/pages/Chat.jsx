import { useEffect, useState, useRef, useCallback } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { useWSContext } from "../context/WebSocketContext"
import Sidebar from "../components/Sidebar"
import API from "../utils/api"
import toast from "react-hot-toast"

export default function Chat() {
  const { appId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const { isConnected } = useWSContext()
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)
  const [otherUser, setOtherUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const bottomRef = useRef()
  const pollRef = useRef()

  const fetchMessages = useCallback(async () => {
    try {
      const res = await API.get(`/chat/application/${appId}`)
      setMessages(res.data)
      if (res.data.length > 0) {
        const other = res.data.find(m => !m.is_mine)
        if (other) setOtherUser({
          name: other.sender_name,
          role: other.sender_role
        })
      }
      setLoading(false)
    } catch (err) {
      toast.error("Failed to load messages")
      setLoading(false)
    }
  }, [appId])

  // Initial load
  useEffect(() => {
    fetchMessages()
  }, [fetchMessages])

  // Poll for new messages every 5 seconds as fallback
  // (WebSocket toasts handle real-time; this keeps the list in sync)
  useEffect(() => {
    pollRef.current = setInterval(() => {
      fetchMessages()
    }, 5000)
    return () => clearInterval(pollRef.current)
  }, [fetchMessages])

  // Auto scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const sendMessage = async () => {
    if (!input.trim() || sending) return
    setSending(true)
    const tempContent = input.trim()
    setInput("")

    // Optimistic update
    const tempMsg = {
      id: `temp-${Date.now()}`,
      content: tempContent,
      sender_name: user?.name,
      sender_role: user?.role,
      is_mine: true,
      sent_at: new Date().toISOString()
    }
    setMessages(prev => [...prev, tempMsg])

    try {
      await API.post(`/chat/application/${appId}`, {
        content: tempContent
      })
      // Refresh to get server-confirmed message
      fetchMessages()
    } catch (err) {
      toast.error("Failed to send message")
      // Remove optimistic message on failure
      setMessages(prev => prev.filter(m => m.id !== tempMsg.id))
      setInput(tempContent)
    } finally {
      setSending(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  if (loading) return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <Sidebar />
      <div className="flex-1 flex items-center justify-center">
        <div className="flex gap-2">
          {[...Array(3)].map((_, i) => (
            <div key={i}
              className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
              style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <Sidebar />
      <div className="flex-1 flex flex-col h-screen">

        {/* Chat Header */}
        <div className="flex items-center gap-4 px-6 py-4 border-b border-white/10 bg-slate-900 shrink-0">
          <button
            onClick={() => navigate(-1)}
            className="text-slate-400 hover:text-white transition text-lg">
            ←
          </button>

          {/* Avatar */}
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center font-bold text-sm">
              {otherUser?.name?.[0]?.toUpperCase() || "?"}
            </div>
            {/* Online dot */}
            <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-slate-900
              ${isConnected ? "bg-green-400" : "bg-slate-500"}`} />
          </div>

          <div className="flex-1">
            <p className="font-semibold">
              {otherUser?.name || "Loading..."}
            </p>
            <p className="text-xs text-slate-400 capitalize flex items-center gap-1">
              <span>{otherUser?.role || ""}</span>
              {isConnected && (
                <span className="text-green-400">· Live</span>
              )}
            </p>
          </div>

          {/* Refresh button */}
          <button
            onClick={fetchMessages}
            className="p-2 rounded-lg hover:bg-white/10 transition text-slate-400 hover:text-white text-sm">
            ↻
          </button>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 min-h-0">
          {messages.length === 0 ? (
            <div className="text-center py-20 text-slate-400">
              <div className="text-5xl mb-4">💬</div>
              <p className="text-lg">No messages yet</p>
              <p className="text-sm mt-1">Start the conversation!</p>
            </div>
          ) : messages.map((msg, i) => {
            const isConsecutive = i > 0 &&
              messages[i - 1].is_mine === msg.is_mine
            return (
              <div key={msg.id || i}
                className={`flex ${msg.is_mine ? "justify-end" : "justify-start"}
                  ${isConsecutive ? "mt-1" : "mt-4"}`}>
                <div className="max-w-xs md:max-w-md lg:max-w-lg">
                  {/* Sender name — only show for first in a group */}
                  {!msg.is_mine && !isConsecutive && (
                    <p className="text-xs text-slate-400 mb-1 ml-1">
                      {msg.sender_name}
                    </p>
                  )}

                  {/* Bubble */}
                  <div className={`px-4 py-3 text-sm leading-relaxed
                    ${msg.is_mine
                      ? "bg-blue-600 text-white rounded-2xl rounded-br-sm"
                      : "bg-white/10 text-slate-200 rounded-2xl rounded-bl-sm"}
                    ${msg.id?.toString().startsWith("temp-")
                      ? "opacity-70"
                      : "opacity-100"}`}>
                    {msg.content}
                  </div>

                  {/* Timestamp */}
                  <p className={`text-xs text-slate-500 mt-1
                    ${msg.is_mine ? "text-right mr-1" : "ml-1"}`}>
                    {new Date(msg.sent_at).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                    {msg.id?.toString().startsWith("temp-") && (
                      <span className="ml-1">· sending...</span>
                    )}
                  </p>
                </div>
              </div>
            )
          })}
          <div ref={bottomRef} />
        </div>

        {/* Input Area */}
        <div className="px-6 py-4 border-t border-white/10 bg-slate-900 shrink-0">
          <div className="flex gap-3 items-end">
            <textarea
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition text-sm resize-none"
              placeholder="Type a message... (Enter to send, Shift+Enter for new line)"
              rows={1}
              value={input}
              onChange={e => {
                setInput(e.target.value)
                // Auto resize
                e.target.style.height = "auto"
                e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px"
              }}
              onKeyDown={handleKeyDown} />
            <button
              onClick={sendMessage}
              disabled={sending || !input.trim()}
              className="px-5 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-medium transition disabled:opacity-50 shrink-0">
              {sending ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : "Send"}
            </button>
          </div>
          <p className="text-xs text-slate-500 mt-2 text-center">
            Messages are visible to both parties in this application
          </p>
        </div>
      </div>
    </div>
  )
}