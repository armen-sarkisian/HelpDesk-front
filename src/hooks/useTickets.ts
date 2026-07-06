import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ticketsApi } from '@/lib/api/endpoints'
import type { TicketPriority, TicketStatus } from '@/lib/api/types'

export const ticketKeys = {
  mine: ['tickets', 'mine'] as const,
  all: ['tickets', 'all'] as const,
  detail: (id: string) => ['ticket', id] as const,
}

export function useMyTickets() {
  return useQuery({ queryKey: ticketKeys.mine, queryFn: ticketsApi.myTickets })
}

export function useAllTickets() {
  return useQuery({ queryKey: ticketKeys.all, queryFn: ticketsApi.allTickets })
}

export function useTicket(id: string | undefined) {
  return useQuery({
    queryKey: ticketKeys.detail(id ?? ''),
    queryFn: () => ticketsApi.byId(id!),
    enabled: Boolean(id),
  })
}

export function useCreateTicket() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ticketsApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ticketKeys.mine }),
  })
}

export function useUpdateTicket(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: { title: string; description: string }) => ticketsApi.update(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ticketKeys.detail(id) })
      qc.invalidateQueries({ queryKey: ticketKeys.mine })
    },
  })
}

/** Invalidate everything a ticket appears in after an admin mutation. */
function useTicketMutation<TArgs>(id: string, mutationFn: (args: TArgs) => Promise<unknown>) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ticketKeys.detail(id) })
      qc.invalidateQueries({ queryKey: ticketKeys.all })
      qc.invalidateQueries({ queryKey: ticketKeys.mine })
    },
  })
}

export function useChangeStatus(id: string) {
  return useTicketMutation<TicketStatus>(id, (status) => ticketsApi.changeStatus(id, status))
}

export function useChangePriority(id: string) {
  return useTicketMutation<TicketPriority>(id, (priority) => ticketsApi.changePriority(id, priority))
}

export function useAssignTicket(id: string) {
  return useTicketMutation<string>(id, (assigneeId) => ticketsApi.assign(id, assigneeId))
}
