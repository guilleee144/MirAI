// src/features/home/homeData.ts
// Plain data access for the Home: the user's library (lean columns) and profile basics.
import { supabase } from '@/services/supabase'
import type { Database } from '@/types/supabase'
import type { Mood } from './moods'

type TrackingRow = Database['public']['Tables']['tracking']['Row']

/** The tracking columns the Home needs. Structurally a ProfileItem, so profileStats accepts it. */
export type HomeItem = Pick<
  TrackingRow,
  'id' | 'content_type' | 'external_id' | 'title' | 'cover_image' | 'status' | 'progress' | 'rating' | 'metadata' | 'created_at' | 'updated_at'
>

const PAGE_SIZE = 1000 // Supabase returns at most 1000 rows per request

export async function fetchHomeItems(userId: string): Promise<HomeItem[]> {
  const items: HomeItem[] = []

  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from('tracking')
      .select('id, content_type, external_id, title, cover_image, status, progress, rating, metadata, created_at, updated_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range(from, from + PAGE_SIZE - 1)

    if (error) throw new Error(error.message)
    if (!data) break
    items.push(...data)
    if (data.length < PAGE_SIZE) break
  }

  return items
}

export interface HomeProfile {
  displayName: string | null
  username: string | null
  avatarUrl: string | null
  mood: Mood | null
  /** Genres picked at sign-up: the fallback taste while the library is still empty. */
  onboardingGenres: Record<string, number>
}

export async function fetchHomeProfile(userId: string): Promise<HomeProfile> {
  const [profileRes, tasteRes] = await Promise.all([
    supabase.from('profiles').select('display_name, username, avatar_url, current_mood').eq('id', userId).maybeSingle(),
    supabase.from('user_taste').select('genres').eq('user_id', userId).maybeSingle(),
  ])
  if (profileRes.error) throw new Error(profileRes.error.message)

  const profile = profileRes.data
  return {
    displayName: profile?.display_name ?? null,
    username: profile?.username ?? null,
    avatarUrl: profile?.avatar_url ?? null,
    mood: profile?.current_mood ?? null,
    onboardingGenres: (tasteRes.data?.genres as Record<string, number> | null) ?? {},
  }
}
