import { Badge, type BadgeProps } from '@/components/ui/badge'
import { TicketPriority, priorityLabels, type TicketPriority as Priority } from '@/lib/api/types'

const variantByPriority: Record<Priority, BadgeProps['variant']> = {
  [TicketPriority.Low]: 'outline',
  [TicketPriority.Medium]: 'secondary',
  [TicketPriority.High]: 'warning',
  [TicketPriority.Critical]: 'destructive',
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  return <Badge variant={variantByPriority[priority]}>{priorityLabels[priority]}</Badge>
}
