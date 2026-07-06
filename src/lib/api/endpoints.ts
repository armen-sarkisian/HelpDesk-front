import { api } from './client'
import type {
  AuthResponse,
  CommentDto,
  TicketDetailsDto,
  TicketDto,
  TicketPriority,
  TicketStatus,
  UserDto,
} from './types'

export const authApi = {
  login: (body: { email: string; password: string }) => api.post<AuthResponse>('/auth/login', body),
  register: (body: { name: string; email: string; password: string }) =>
    api.post<AuthResponse>('/auth/register', body),
}

export const ticketsApi = {
  myTickets: () => api.get<TicketDto[]>('/tickets'),
  allTickets: () => api.get<TicketDto[]>('/tickets/all'),
  byId: (id: string) => api.get<TicketDetailsDto>(`/tickets/${id}`),
  create: (body: { title: string; description: string; priority: TicketPriority }) =>
    api.post<TicketDto>('/tickets', body),
  update: (id: string, body: { title: string; description: string }) =>
    api.put<TicketDto>(`/tickets/${id}`, body),
  changeStatus: (id: string, status: TicketStatus) =>
    api.put<TicketDto>(`/tickets/${id}/status`, { status }),
  changePriority: (id: string, priority: TicketPriority) =>
    api.put<TicketDto>(`/tickets/${id}/priority`, { priority }),
  assign: (id: string, assigneeId: string) =>
    api.put<TicketDto>(`/tickets/${id}/assign`, { assigneeId }),
}

export const commentsApi = {
  add: (body: { ticketId: string; message: string }) => api.post<CommentDto>('/comments', body),
  delete: (id: string) => api.del<void>(`/comments/${id}`),
}

export const usersApi = {
  all: () => api.get<UserDto[]>('/users'),
}
