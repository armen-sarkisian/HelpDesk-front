import { Badge, type BadgeProps } from '@/components/ui/badge'
import { TicketStatus, statusLabels, type TicketStatus as Status } from '@/lib/api/types'

const variantByStatus: Record<Status, BadgeProps['variant']> = {
  [TicketStatus.Open]: 'secondary',
  [TicketStatus.InProgress]: 'warning',
  [TicketStatus.Resolved]: 'success',
  [TicketStatus.Closed]: 'outline',
}

export function StatusBadge({ status }: { status: Status }) {
  return <Badge variant={variantByStatus[status]}>{statusLabels[status]}</Badge>
}
