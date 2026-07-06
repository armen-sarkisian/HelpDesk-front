import { Link } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { useMyTickets } from '@/hooks/useTickets'
import { TicketList } from '@/components/TicketList'
import { PageSpinner } from '@/components/ui/spinner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { buttonVariants } from '@/components/ui/button'
import { TicketStatus, statusLabels } from '@/lib/api/types'

export function DashboardPage() {
  const { user } = useAuth()
  const { data: tickets, isLoading } = useMyTickets()

  if (isLoading || !tickets) return <PageSpinner />

  const counts = {
    [TicketStatus.Open]: 0,
    [TicketStatus.InProgress]: 0,
    [TicketStatus.Resolved]: 0,
    [TicketStatus.Closed]: 0,
  }
  for (const ticket of tickets) counts[ticket.status]++

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Welcome, {user?.name}</h1>
          <p className="text-sm text-muted-foreground">Here's an overview of your tickets.</p>
        </div>
        <Link to="/tickets/new" className={buttonVariants()}>
          New Ticket
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {(Object.keys(counts) as unknown as (keyof typeof counts)[]).map((status) => (
          <Card key={status}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {statusLabels[status]}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold">{counts[status]}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Recent tickets</h2>
        <TicketList tickets={tickets.slice(0, 5)} emptyText="You haven't created any tickets yet." />
      </div>
    </div>
  )
}
