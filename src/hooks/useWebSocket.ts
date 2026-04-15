import { useEffect, useRef, useCallback } from 'react'
import { Client, IMessage, StompSubscription } from '@stomp/stompjs'
import { useSelector, useDispatch } from 'react-redux'
import { RootState } from '@/store/store'
import { addNotification } from '@/store/notificationSlice'
import { Notification } from '@/types/message'

const WS_URL = process.env.EXPO_PUBLIC_WS_URL ?? 'ws://localhost:8080/ws/websocket'

let stompClient: Client | null = null

export function useWebSocket() {
  const { accessToken, user } = useSelector((s: RootState) => s.auth)
  const dispatch = useDispatch()
  const subscriptions = useRef<Map<string, StompSubscription>>(new Map())

  useEffect(() => {
    if (!accessToken || !user) return

    stompClient = new Client({
      brokerURL: WS_URL,
      connectHeaders: { Authorization: `Bearer ${accessToken}` },
      reconnectDelay: 5000,
      // Required for React Native WebSocket compatibility
      forceBinaryWSFrames: true,
      appendMissingNULLonIncoming: true,
      onConnect: () => {
        stompClient?.subscribe(
          `/user/${user.id}/queue/notifications`,
          (msg: IMessage) => {
            const notification: Notification = JSON.parse(msg.body)
            dispatch(addNotification(notification))
          }
        )
      },
      onDisconnect: () => {
        subscriptions.current.clear()
      },
    })

    stompClient.activate()

    return () => {
      stompClient?.deactivate()
      stompClient = null
    }
  }, [accessToken, user, dispatch])

  const subscribe = useCallback((destination: string, callback: (msg: IMessage) => void) => {
    if (!stompClient?.connected) return
    if (subscriptions.current.has(destination)) return
    const sub = stompClient.subscribe(destination, callback)
    subscriptions.current.set(destination, sub)
  }, [])

  const unsubscribe = useCallback((destination: string) => {
    subscriptions.current.get(destination)?.unsubscribe()
    subscriptions.current.delete(destination)
  }, [])

  const publish = useCallback((destination: string, body: object) => {
    stompClient?.publish({ destination, body: JSON.stringify(body) })
  }, [])

  return { subscribe, unsubscribe, publish }
}
