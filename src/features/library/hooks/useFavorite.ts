// src/features/library/hooks/useFavorite.ts
// Favorites (the heart button). Stored in their own table: a title can be a favorite
// without being in the library, and AniList / Steam syncs never touch them.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/providers/AuthProvider'
import { supabase } from '@/services/supabase'
import type { Database } from '@/types/supabase'
import type { LibraryType } from '../constants'

export type FavoriteRow = Database['public']['Tables']['favorites']['Row']

export interface FavoriteTarget {
  contentType: LibraryType
  externalId: string
  title: string
  coverImage: string | null
}

const FAVORITES_LIMIT = 60

export const favoritesKey = (userId: string | undefined) => ['favorites', userId] as const
const flagKey = (userId: string | undefined, type: LibraryType, externalId: string) =>
  ['favorite', type, userId, externalId] as const

/** Whether one title is a favorite. */
export function useIsFavorite(target: FavoriteTarget) {
  const { user } = useAuth()
  return useQuery({
    queryKey: flagKey(user?.id, target.contentType, target.externalId),
    enabled: !!user?.id,
    queryFn: async (): Promise<boolean> => {
      const { count, error } = await supabase
        .from('favorites')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user!.id)
        .eq('content_type', target.contentType)
        .eq('external_id', target.externalId)
      if (error) throw new Error(error.message)
      return (count ?? 0) > 0
    },
  })
}

/** Adds or removes the heart. The heart flips instantly and rolls back if saving fails. */
export function useToggleFavorite(target: FavoriteTarget) {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const key = flagKey(user?.id, target.contentType, target.externalId)

  return useMutation({
    mutationFn: async (makeFavorite: boolean): Promise<void> => {
      if (!user?.id) throw new Error('You need to be signed in.')

      if (makeFavorite) {
        const { error } = await supabase.from('favorites').upsert(
          {
            user_id: user.id,
            content_type: target.contentType,
            external_id: target.externalId,
            title: target.title,
            cover_image: target.coverImage,
          },
          { onConflict: 'user_id,content_type,external_id', ignoreDuplicates: true }
        )
        if (error) throw new Error(error.message)
        return
      }

      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('content_type', target.contentType)
        .eq('external_id', target.externalId)
      if (error) throw new Error(error.message)
    },
    onMutate: async (makeFavorite) => {
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<boolean>(key)
      queryClient.setQueryData(key, makeFavorite)
      return { previous }
    },
    onError: (_error, _variables, context) => {
      queryClient.setQueryData(key, context?.previous ?? false)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: favoritesKey(user?.id) }),
  })
}

/** All favorites, newest first: the Profile section. */
export function useFavorites() {
  const { user } = useAuth()
  return useQuery({
    queryKey: favoritesKey(user?.id),
    enabled: !!user?.id,
    queryFn: async (): Promise<FavoriteRow[]> => {
      const { data, error } = await supabase
        .from('favorites')
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false })
        .limit(FAVORITES_LIMIT)
      if (error) throw new Error(error.message)
      return data ?? []
    },
  })
}
