// src/features/home/hooks/useHomeData.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/providers/AuthProvider'
import { supabase } from '@/services/supabase'
import { fetchHomeItems, fetchHomeProfile, type HomeProfile } from '../homeData'
import type { Mood } from '../moods'

export const homeKeys = {
  all: ['home'] as const,
  profile: (userId: string | undefined) => ['home', 'profile', userId] as const,
  library: (userId: string | undefined) => ['home', 'library', userId] as const,
}

const STALE_MS = 1000 * 30

export function useHomeProfile() {
  const { user } = useAuth()
  return useQuery({
    queryKey: homeKeys.profile(user?.id),
    enabled: !!user?.id,
    staleTime: STALE_MS,
    queryFn: () => fetchHomeProfile(user!.id),
  })
}

export function useHomeLibrary() {
  const { user } = useAuth()
  return useQuery({
    queryKey: homeKeys.library(user?.id),
    enabled: !!user?.id,
    staleTime: STALE_MS,
    queryFn: () => fetchHomeItems(user!.id),
  })
}

/** Saves the current mood on the profile (the chat reads it too). Optimistic, with rollback. */
export function useSetMood() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const key = homeKeys.profile(user?.id)

  return useMutation({
    mutationFn: async (mood: Mood | null) => {
      const { error } = await supabase.from('profiles').update({ current_mood: mood }).eq('id', user!.id)
      if (error) throw new Error(error.message)
    },
    onMutate: async (mood) => {
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<HomeProfile>(key)
      if (previous) queryClient.setQueryData<HomeProfile>(key, { ...previous, mood })
      return { previous }
    },
    onError: (_error, _mood, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous)
    },
  })
}
