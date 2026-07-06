import { Link, useParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, Trash2 } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import {
  ticketKeys,
  useAssignTicket,
  useChangePriority,
  useChangeStatus,
  useTicket,
  useUpdateTicket,
} from '@/hooks/useTickets'
import { useAddComment, useDeleteComment } from '@/hooks/useComments'
import { useUsers } from '@/hooks/useUsers'
import { useTicketHub } from '@/lib/signalr'
import {
  TicketPriority,
  allowedNextStatuses,
  priorityLabels,
  statusLabels,
  type TicketDetailsDto,
} from '@/lib/api/types'
import { StatusBadge } from '@/components/StatusBadge'
import { PriorityBadge } from '@/components/PriorityBadge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageSpinner } from '@/components/ui/spinner'

function EditTicketForm({ ticket }: { ticket: TicketDetailsDto }) {
  const update = useUpdateTicket(ticket.id)
  const schema = z.object({
    title: z.string().min(1, 'Required').max(200),
    description: z.string().min(1, 'Required').max(4000),
  })
  type Values = z.infer<typeof schema>
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { title: ticket.title, description: ticket.description },
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Edit ticket</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-3" onSubmit={handleSubmit((v) => update.mutateAsync(v))} noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="edit-title">Title</Label>
            <Input id="edit-title" {...register('title')} />
            {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="edit-description">Description</Label>
            <Textarea id="edit-description" rows={4} {...register('description')} />
            {errors.description && (
              <p className="text-xs text-destructive">{errors.description.message}</p>
            )}
          </div>
          <Button type="submit" size="sm" disabled={isSubmitting}>
            Save changes
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

function AdminControls({ ticket }: { ticket: TicketDetailsDto }) {
  const changeStatus = useChangeStatus(ticket.id)
  const changePriority = useChangePriority(ticket.id)
  const assign = useAssignTicket(ticket.id)
  const { data: users } = useUsers()
  const nextStatuses = allowedNextStatuses[ticket.status]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Admin controls</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1.5">
          <Label>Status</Label>
          {nextStatuses.length === 0 ? (
            <p className="text-sm text-muted-foreground">This ticket is closed (terminal state).</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {nextStatuses.map((status) => (
                <Button
                  key={status}
                  size="sm"
                  variant="outline"
                  disabled={changeStatus.isPending}
                  onClick={() => changeStatus.mutate(status)}
                >
                  Move to {statusLabels[status]}
                </Button>
              ))}
            </div>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="admin-priority">Priority</Label>
            <Select
              id="admin-priority"
              value={ticket.priority}
              onChange={(e) => changePriority.mutate(Number(e.currentTarget.value) as TicketPriority)}
            >
              {Object.values(TicketPriority).map((value) => (
                <option key={value} value={value}>
                  {priorityLabels[value]}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="admin-assignee">Assignee</Label>
            <Select
              id="admin-assignee"
              value={ticket.assignedToId ?? ''}
              onChange={(e) => e.currentTarget.value && assign.mutate(e.currentTarget.value)}
            >
              <option value="" disabled>
                Select a user…
              </option>
              {users?.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function CommentsSection({ ticket, isAdmin }: { ticket: TicketDetailsDto; isAdmin: boolean }) {
  const addComment = useAddComment(ticket.id)
  const deleteComment = useDeleteComment(ticket.id)
  const schema = z.object({ message: z.string().min(1, 'Write something').max(2000) })
  type Values = z.infer<typeof schema>
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) })

  async function onSubmit(values: Values) {
    await addComment.mutateAsync(values.message)
    reset()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Comments ({ticket.comments.length})</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          {ticket.comments.length === 0 && (
            <p className="text-sm text-muted-foreground">No comments yet.</p>
          )}
          {ticket.comments.map((comment) => (
            <div key={comment.id} className="rounded-md border bg-secondary/30 p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{comment.userName}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    {new Date(comment.createdAt).toLocaleString()}
                  </span>
                  {isAdmin && (
                    <button
                      type="button"
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() => deleteComment.mutate(comment.id)}
                      aria-label="Delete comment"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
              <p className="mt-1 whitespace-pre-wrap text-sm">{comment.message}</p>
            </div>
          ))}
        </div>

        <form className="space-y-2" onSubmit={handleSubmit(onSubmit)} noValidate>
          <Textarea placeholder="Add a comment…" rows={3} {...register('message')} />
          {errors.message && <p className="text-xs text-destructive">{errors.message.message}</p>}
          <Button type="submit" size="sm" disabled={isSubmitting}>
            Post comment
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

export function TicketDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const queryClient = useQueryClient()
  const { user, isAdmin } = useAuth()
  const { data: ticket, isLoading, isError } = useTicket(id)

  // Live updates: refetch the ticket when the server broadcasts a change for it.
  useTicketHub(id, {
    onStatusChanged: () => queryClient.invalidateQueries({ queryKey: ticketKeys.detail(id ?? '') }),
    onAssigned: () => queryClient.invalidateQueries({ queryKey: ticketKeys.detail(id ?? '') }),
    onCommentAdded: () => queryClient.invalidateQueries({ queryKey: ticketKeys.detail(id ?? '') }),
  })

  if (isLoading) return <PageSpinner />
  if (isError || !ticket) {
    return <p className="text-sm text-muted-foreground">Ticket not found.</p>
  }

  const canEdit = ticket.createdById === user?.userId && ticket.assignedToId === null

  return (
    <div className="space-y-6">
      <Link to="/tickets" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" />
        Back to tickets
      </Link>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <CardTitle>{ticket.title}</CardTitle>
            <div className="flex shrink-0 gap-2">
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="whitespace-pre-wrap text-sm">{ticket.description}</p>
          <p className="text-xs text-muted-foreground">
            Created by {ticket.createdByName} on {new Date(ticket.createdAt).toLocaleString()}
            {ticket.assignedToName ? ` · assigned to ${ticket.assignedToName}` : ' · unassigned'}
          </p>
        </CardContent>
      </Card>

      {canEdit && <EditTicketForm ticket={ticket} />}
      {isAdmin && <AdminControls ticket={ticket} />}

      <CommentsSection ticket={ticket} isAdmin={isAdmin} />
    </div>
  )
}
