import { useEffect } from 'react'
import { HubConnectionBuilder, HubConnectionState, type HubConnection } from '@microsoft/signalr'
import { getToken } from './api/client'
import type { CommentDto, TicketDto } from './api/types'

interface TicketHubHandlers {
  onStatusChanged?: (ticket: TicketDto) => void
  onAssigned?: (ticket: TicketDto) => void
  onCommentAdded?: (comment: CommentDto) => void
}

/**
 * Subscribes to real-time updates for a single ticket. Connects to the SignalR hub (JWT passed
 * via the query string, as the backend expects for WebSockets), joins the ticket's group and
 * wires the server events to the supplied callbacks.
 */
export function useTicketHub(ticketId: string | undefined, handlers: TicketHubHandlers): void {
  useEffect(() => {
    if (!ticketId) return

    const connection: HubConnection = new HubConnectionBuilder()
      .withUrl(`/hubs/tickets?access_token=${getToken() ?? ''}`)
      .withAutomaticReconnect()
      .build()

    if (handlers.onStatusChanged) connection.on('TicketStatusChanged', handlers.onStatusChanged)
    if (handlers.onAssigned) connection.on('TicketAssigned', handlers.onAssigned)
    if (handlers.onCommentAdded) connection.on('CommentAdded', handlers.onCommentAdded)

    let cancelled = false
    connection
      .start()
      .then(() => {
        if (!cancelled) return connection.invoke('JoinTicket', ticketId)
      })
      .catch(() => {
        /* connection errors are non-fatal for the UI; polling/query data still works */
      })

    return () => {
      cancelled = true
      if (connection.state === HubConnectionState.Connected) {
        connection.invoke('LeaveTicket', ticketId).catch(() => {})
      }
      connection.stop().catch(() => {})
    }
    // Re-run only when the ticket changes; handlers are stable enough for this demo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ticketId])
}
