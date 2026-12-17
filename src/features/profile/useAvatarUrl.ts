// src/features/profile/useAvatarUrl.ts
// The profile photo, shared by the Profile tab icon and the Profile screen. The Profile
// screen refreshes this cache whenever it loads, so a new photo shows up on the tab too.
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/providers/AuthProvider'
import { supabase } from '@/services/supabase'

export const avatarQueryKey = (userId: string | undefined) => ['profile', 'avatar', userId] as const

export function useAvatarUrl() {
  const { user } = useAuth()
  return useQuery({
    queryKey: avatarQueryKey(user?.id),
    enabled: !!user?.id,
    staleTime: 1000 * 60 * 10,
    queryFn: async (): Promise<string | null> => {
      const { data } = await supabase.from('profiles').select('avatar_url').eq('id', user!.id).maybeSingle()
      return data?.avatar_url ?? null
    },
  })
}
