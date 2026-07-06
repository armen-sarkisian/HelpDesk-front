import { useAllTickets } from '@/hooks/useTickets'
import { TicketList } from '@/components/TicketList'
import { PageSpinner } from '@/components/ui/spinner'

export function AdminDashboardPage() {
  const { data: tickets, isLoading } = useAllTickets()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
        <p className="text-sm text-muted-foreground">All tickets across the system.</p>
      </div>
      {isLoading || !tickets ? (
        <PageSpinner />
      ) : (
        <TicketList tickets={tickets} emptyText="No tickets in the system yet." />
      )}
    </div>
  )
}
