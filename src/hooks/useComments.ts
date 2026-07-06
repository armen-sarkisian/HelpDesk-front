import { useMutation, useQueryClient } from '@tanstack/react-query'
import { commentsApi } from '@/lib/api/endpoints'
import { ticketKeys } from './useTickets'

export function useAddComment(ticketId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (message: string) => commentsApi.add({ ticketId, message }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ticketKeys.detail(ticketId) }),
  })
}

export function useDeleteComment(ticketId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (commentId: string) => commentsApi.delete(commentId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ticketKeys.detail(ticketId) }),
  })
}
