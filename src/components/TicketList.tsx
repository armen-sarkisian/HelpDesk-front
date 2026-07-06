import { Link } from 'react-router-dom'
import { StatusBadge } from './StatusBadge'
import { PriorityBadge } from './PriorityBadge'
import { Card } from '@/components/ui/card'
import type { TicketDto } from '@/lib/api/types'

function TicketRow({ ticket }: { ticket: TicketDto }) {
  return (
    <Link to={`/tickets/${ticket.id}`} className="block">
      <Card className="p-4 transition-colors hover:bg-secondary/50">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="truncate font-medium">{ticket.title}</p>
            <p className="mt-1 truncate text-sm text-muted-foreground">{ticket.description}</p>
            <p className="mt-2 text-xs text-muted-foreground">
              #{ticket.id.slice(0, 8)} · by {ticket.createdByName}
              {ticket.assignedToName ? ` · assigned to ${ticket.assignedToName}` : ' · unassigned'} ·{' '}
              {new Date(ticket.createdAt).toLocaleDateString()}
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-2">
            <StatusBadge status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
          </div>
        </div>
      </Card>
    </Link>
  )
}

export function TicketList({ tickets, emptyText }: { tickets: TicketDto[]; emptyText?: string }) {
  if (tickets.length === 0) {
    return (
      <Card className="p-8 text-center text-sm text-muted-foreground">
        {emptyText ?? 'No tickets yet.'}
      </Card>
    )
  }
  return (
    <div className="space-y-3">
      {tickets.map((ticket) => (
        <TicketRow key={ticket.id} ticket={ticket} />
      ))}
    </div>
  )
}
