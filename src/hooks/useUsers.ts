import { useQuery } from '@tanstack/react-query'
import { usersApi } from '@/lib/api/endpoints'

export function useUsers(enabled = true) {
  return useQuery({ queryKey: ['users'], queryFn: usersApi.all, enabled })
}
