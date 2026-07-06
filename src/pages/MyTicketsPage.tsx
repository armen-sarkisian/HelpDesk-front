import { Link } from 'react-router-dom'
import { useMyTickets } from '@/hooks/useTickets'
import { TicketList } from '@/components/TicketList'
import { PageSpinner } from '@/components/ui/spinner'
import { buttonVariants } from '@/components/ui/button'

export function MyTicketsPage() {
  const { data: tickets, isLoading } = useMyTickets()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">My Tickets</h1>
        <Link to="/tickets/new" className={buttonVariants()}>
          New Ticket
        </Link>
      </div>
      {isLoading || !tickets ? (
        <PageSpinner />
      ) : (
        <TicketList tickets={tickets} emptyText="You haven't created any tickets yet." />
      )}
    </div>
  )
}
