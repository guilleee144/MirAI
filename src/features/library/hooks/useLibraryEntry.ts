// src/features/library/hooks/useLibraryEntry.ts
// Reading and changing one title's place in the user's library. Shared by the anime,
// manga and game detail screens.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/providers/AuthProvider'
import { supabase } from '@/services/supabase'
import type { Database } from '@/types/supabase'
import type { LibraryType, TrackingStatus } from '../constants'

type TrackingRow = Database['public']['Tables']['tracking']['Row']
type TrackingInsert = Database['public']['Tables']['tracking']['Insert']

const UNIQUE_VIOLATION = '23505'

/** What the detail screen knows about the title it is showing. */
export interface LibraryTarget {
  contentType: LibraryType
  externalId: string
  title: string
  coverImage: string | null
  /** Episodes / chapters, used to fill the progress when a title is marked completed. */
  totalProgress?: number | null
  /** Stored with the entry: it feeds the taste charts on the profile. */
  genres?: string[]
  /** Extra data to keep with a new entry (e.g. the Steam app id). */
  metadata?: Record<string, unknown>
}

const entryKey = (userId: string | undefined, type: LibraryType, externalId: string) =>
  ['tracking', type, userId, externalId] as const

/** The user's row for this title, or null when it is not in the library. */
export function useLibraryEntry(type: LibraryType, externalId: string) {
  const { user } = useAuth()
  return useQuery({
    queryKey: entryKey(user?.id, type, externalId),
    enabled: !!user?.id,
    queryFn: async (): Promise<TrackingRow | null> => {
      const { data, error } = await supabase
        .from('tracking')
        .select('*')
        .eq('user_id', user!.id)
        .eq('content_type', type)
        .eq('external_id', externalId)
        .maybeSingle()
      if (error) throw new Error(error.message)
      return data
    },
  })
}

/** Adds the title with the given status, or changes the status of an existing entry. */
export function useSetLibraryStatus(target: LibraryTarget) {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const key = entryKey(user?.id, target.contentType, target.externalId)

  return useMutation({
    mutationFn: async (status: TrackingStatus): Promise<TrackingRow> => {
      if (!user?.id) throw new Error('You need to be signed in.')

      const existing = queryClient.getQueryData<TrackingRow | null>(key)
      const total = target.totalProgress ?? 0
      // Completed means everything was watched/read.
      const progress = status === 'completed' && total > (existing?.progress ?? 0) ? total : undefined

      const update = async () => {
        const { data, error } = await supabase
          .from('tracking')
          .update({ status, ...(progress !== undefined ? { progress } : {}) })
          .eq('user_id', user.id)
          .eq('content_type', target.contentType)
          .eq('external_id', target.externalId)
          .select()
          .single()
        if (error) throw new Error(error.message)
        return data
      }

      if (existing) return update()

      const row: TrackingInsert = {
        user_id: user.id,
        content_type: target.contentType,
        external_id: target.externalId,
        title: target.title,
        cover_image: target.coverImage,
        status,
        progress: progress ?? 0,
        metadata: { source: 'app', ...(target.genres ? { genres: target.genres } : {}), ...target.metadata },
      }
      const { data, error } = await supabase.from('tracking').insert(row).select().single()
      // Already there (e.g. synced a moment ago): just change its status.
      if (error?.code === UNIQUE_VIOLATION) return update()
      if (error) throw new Error(error.message)
      return data
    },
    onSuccess: (row) => queryClient.setQueryData(key, row),
  })
}

export function useRemoveLibraryEntry(target: LibraryTarget) {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const key = entryKey(user?.id, target.contentType, target.externalId)

  return useMutation({
    mutationFn: async (): Promise<void> => {
      if (!user?.id) throw new Error('You need to be signed in.')
      const { data, error } = await supabase
        .from('tracking')
        .delete()
        .eq('user_id', user.id)
        .eq('content_type', target.contentType)
        .eq('external_id', target.externalId)
        .select('id')
      if (error) throw new Error(error.message)
      // Row-level security can silently block a delete: report it instead of faking success.
      if (!data || data.length === 0) throw new Error("Couldn't remove it from your list.")
    },
    onSuccess: () => queryClient.setQueryData(key, null),
  })
}
