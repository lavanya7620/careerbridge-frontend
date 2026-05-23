import { createContext, useContext, useEffect, useRef, useState, useCallback } from "react"
import toast from "react-hot-toast"

const WSContext = createContext(null)

export function WebSocketProvider({ children }) {
  const ws = useRef(null)
  const [isConnected, setIsConnected] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const reconnectTimer = useRef(null)
  const isConnecting = useRef(false)

  const connect = useCallback(() => {
    const token = localStorage.getItem("token")
    if (!token) return
    if (isConnecting.current) return
    if (ws.current?.readyState === WebSocket.OPEN) return
    if (ws.current?.readyState === WebSocket.CONNECTING) return

    isConnecting.current = true

    try {
      const wsUrl = import.meta.env.VITE_WS_URL || "ws://localhost:8000"
      ws.current = new WebSocket(`${wsUrl}/ws/${token}`)

      ws.current.onopen = () => {
        isConnecting.current = false
        setIsConnected(true)
        clearTimeout(reconnectTimer.current)
      }

      ws.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)

          if (data.unread_count !== undefined) {
            setUnreadCount(data.unread_count)
          }
          if (data.type === "notification") {
            setUnreadCount(c => c + 1)
            toast(data.message, {
              icon: "🔔",
              style: {
                background: "#1e293b",
                color: "#fff",
                border: "1px solid rgba(255,255,255,0.1)"
              }
            })
          }
          if (data.type === "job_match") {
            toast(`🎯 ${data.message}`, {
              duration: 5000,
              style: {
                background: "#1e3a5f",
                color: "#93c5fd",
                border: "1px solid rgba(59,130,246,0.3)"
              }
            })
          }
          if (data.type === "new_message") {
            toast(`💬 ${data.sender_name}: ${data.content?.slice(0, 50)}`, {
              duration: 4000,
              style: {
                background: "#1e293b",
                color: "#fff",
                border: "1px solid rgba(255,255,255,0.1)"
              }
            })
          }
        } catch (err) {}
      }

      ws.current.onclose = (event) => {
        isConnecting.current = false
        setIsConnected(false)
        if (event.code !== 1000 && localStorage.getItem("token")) {
          reconnectTimer.current = setTimeout(() => connect(), 8000)
        }
      }

      ws.current.onerror = () => {
        isConnecting.current = false
        ws.current?.close()
      }
    } catch (err) {
      isConnecting.current = false
    }
  }, [])

  // Connect when token appears, disconnect when it disappears
  useEffect(() => {
    const token = localStorage.getItem("token")
    if (token) connect()
  
    const handleLogin = () => {
      setTimeout(() => connect(), 200)
    }
    const handleLogout = () => {
      clearTimeout(reconnectTimer.current)
      ws.current?.close(1000)
      setIsConnected(false)
    }
  
    window.addEventListener("auth-login", handleLogin)
    window.addEventListener("auth-logout", handleLogout)
  
    return () => {
      clearTimeout(reconnectTimer.current)
      ws.current?.close(1000)
      window.removeEventListener("auth-login", handleLogin)
      window.removeEventListener("auth-logout", handleLogout)
    }
  }, [connect])

  const disconnect = useCallback(() => {
    clearTimeout(reconnectTimer.current)
    ws.current?.close(1000)
    setIsConnected(false)
  }, [])

  const reconnect = useCallback(() => {
    ws.current?.close(1000)
    setTimeout(() => connect(), 500)
  }, [connect])

  return (
    <WSContext.Provider value={{
      isConnected, unreadCount, setUnreadCount, reconnect, disconnect
    }}>
      {children}
    </WSContext.Provider>
  )
}

export const useWSContext = () => useContext(WSContext)