// Mirrors the backend DTOs / enums. Enums are serialized as numbers by the API, so we model
// them as const maps + value unions (project config forbids TS `enum`).

export const TicketStatus = { Open: 0, InProgress: 1, Resolved: 2, Closed: 3 } as const
export type TicketStatus = (typeof TicketStatus)[keyof typeof TicketStatus]

export const TicketPriority = { Low: 0, Medium: 1, High: 2, Critical: 3 } as const
export type TicketPriority = (typeof TicketPriority)[keyof typeof TicketPriority]

export const UserRole = { User: 0, Admin: 1 } as const
export type UserRole = (typeof UserRole)[keyof typeof UserRole]

export const statusLabels: Record<TicketStatus, string> = {
  [TicketStatus.Open]: 'Open',
  [TicketStatus.InProgress]: 'In Progress',
  [TicketStatus.Resolved]: 'Resolved',
  [TicketStatus.Closed]: 'Closed',
}

export const priorityLabels: Record<TicketPriority, string> = {
  [TicketPriority.Low]: 'Low',
  [TicketPriority.Medium]: 'Medium',
  [TicketPriority.High]: 'High',
  [TicketPriority.Critical]: 'Critical',
}

/** Allowed forward transitions, mirroring the backend's TicketStatusRules. */
export const allowedNextStatuses: Record<TicketStatus, TicketStatus[]> = {
  [TicketStatus.Open]: [TicketStatus.InProgress],
  [TicketStatus.InProgress]: [TicketStatus.Resolved],
  [TicketStatus.Resolved]: [TicketStatus.Closed],
  [TicketStatus.Closed]: [],
}

export interface AuthResponse {
  token: string
  userId: string
  name: string
  email: string
  role: UserRole
}

export interface UserDto {
  id: string
  name: string
  email: string
  role: UserRole
}

export interface TicketDto {
  id: string
  title: string
  description: string
  status: TicketStatus
  priority: TicketPriority
  createdAt: string
  updatedAt: string | null
  createdById: string
  createdByName: string
  assignedToId: string | null
  assignedToName: string | null
}

export interface CommentDto {
  id: string
  message: string
  createdAt: string
  userId: string
  userName: string
}

export interface TicketDetailsDto extends TicketDto {
  comments: CommentDto[]
}
