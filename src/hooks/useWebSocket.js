import { useEffect, useRef, useCallback, useState } from "react"

export function useWebSocket(onMessage) {
  const ws = useRef(null)
  const [isConnected, setIsConnected] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const reconnectTimer = useRef(null)
  const onMessageRef = useRef(onMessage)

  // Keep ref updated without triggering reconnect
  useEffect(() => {
    onMessageRef.current = onMessage
  }, [onMessage])

  const connect = useCallback(() => {
    const token = localStorage.getItem("token")
    if (!token) return

    // Don't reconnect if already open
    if (ws.current?.readyState === WebSocket.OPEN) return
    if (ws.current?.readyState === WebSocket.CONNECTING) return

    try {
      ws.current = new WebSocket(`ws://localhost:8000/ws/${token}`)

      ws.current.onopen = () => {
        setIsConnected(true)
        clearTimeout(reconnectTimer.current)
        console.log("WebSocket connected")

        const ping = setInterval(() => {
          if (ws.current?.readyState === WebSocket.OPEN) {
            ws.current.send(JSON.stringify({ type: "ping" }))
          }
        }, 30000)
        ws.current._pingInterval = ping
      }

      ws.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          if (data.unread_count !== undefined) {
            setUnreadCount(data.unread_count)
          }
          if (onMessageRef.current) onMessageRef.current(data)
        } catch (err) {
          console.error("WS parse error", err)
        }
      }

      ws.current.onclose = (event) => {
        setIsConnected(false)
        clearInterval(ws.current?._pingInterval)
        // Only reconnect if not intentionally closed
        if (event.code !== 1000) {
          reconnectTimer.current = setTimeout(() => connect(), 5000)
        }
      }

      ws.current.onerror = () => {
        ws.current?.close()
      }
    } catch (err) {
      console.error("WebSocket error", err)
    }
  }, []) // empty deps — connect never changes

  useEffect(() => {
    connect()
    return () => {
      clearTimeout(reconnectTimer.current)
      clearInterval(ws.current?._pingInterval)
      // Clean close — code 1000 prevents reconnect
      ws.current?.close(1000)
    }
  }, [connect])

  const send = useCallback((data) => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(data))
    }
  }, [])

  return { isConnected, unreadCount, send }
}