// src/features/home/hooks/useRecommendations.ts
// Fetches candidate pools (AniList + Steam) for the user's taste / mood and ranks them
// locally. The network part is keyed by the genres it fetches, so changing the mood
// refetches only when it actually changes which genres are needed.
import { useMemo } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useAuth } from '@/providers/AuthProvider'
import { computeTaste } from '@/features/profile/profileStats'
import type { FavoriteRow } from '@/features/library/hooks/useFavorite'
import { useStoreLocale } from '@/features/discover/hooks/useSteamStore'
import { getRecommendationPool, getTrendingAnime, getTrendingManga, type AniListMedia } from '@/services/anilist'
import { getStoreList, type StoreLocale } from '@/services/steamStore'
import type { HomeItem } from '../homeData'
import type { MoodOption } from '../moods'
import { buildPlan, interleave, rankGames, rankMedia, type GamePool, type RecommendationPlan } from '../recommend'

const ANIME_COUNT = 6
const MANGA_COUNT = 4
const GAME_COUNT = 5
const GAMES_PER_POOL = 30

interface Candidates {
  anime: AniListMedia[]
  manga: AniListMedia[]
  games: GamePool[]
}

async function fetchMediaCandidates(type: 'ANIME' | 'MANGA', genres: string[]): Promise<AniListMedia[]> {
  if (genres.length === 0) {
    const page = await (type === 'ANIME' ? getTrendingAnime(1, 30) : getTrendingManga(1, 30))
    return page.media
  }
  // Two pages: heavy users already own most of the first 50 popular titles.
  const pages = await Promise.all([getRecommendationPool(genres, type, 1), getRecommendationPool(genres, type, 2)])
  return pages.flatMap((page) => page.media)
}

async function fetchGameCandidates(plan: RecommendationPlan, locale: StoreLocale): Promise<GamePool[]> {
  if (plan.gameGenres.length === 0) {
    const page = await getStoreList('topsellers', locale, 0, GAMES_PER_POOL)
    return [{ plan: null, games: page.games }]
  }
  return Promise.all(
    plan.gameGenres.map(async (entry): Promise<GamePool> => {
      // One genre failing (or being empty) must not take the others down with it.
      const page = await getStoreList('topsellers', locale, 0, GAMES_PER_POOL, entry.tagId).catch(() => null)
      return { plan: entry, games: page?.games ?? [] }
    })
  )
}

interface UseRecommendationsInput {
  items: HomeItem[] | undefined
  favorites: FavoriteRow[] | undefined
  mood: MoodOption | null
  onboardingGenres: Record<string, number> | undefined
}

export function useRecommendations({ items, favorites, mood, onboardingGenres }: UseRecommendationsInput) {
  const { user } = useAuth()
  const locale = useStoreLocale()
  const isReady = !!items && !!onboardingGenres

  const plan = useMemo(
    () => (items && onboardingGenres ? buildPlan(computeTaste(items, onboardingGenres), mood) : null),
    [items, onboardingGenres, mood]
  )

  const candidates = useQuery({
    queryKey: ['home', 'recommendations', user?.id, plan?.signature, locale.priceCountry],
    enabled: isReady && !!plan && !!user?.id,
    staleTime: 1000 * 60 * 30,
    placeholderData: keepPreviousData,
    queryFn: async (): Promise<Candidates> => {
      // A failing source must not blank the whole row.
      const [anime, manga, games] = await Promise.all([
        fetchMediaCandidates('ANIME', plan!.mediaGenres).catch(() => []),
        fetchMediaCandidates('MANGA', plan!.mediaGenres).catch(() => []),
        fetchGameCandidates(plan!, locale).catch(() => []),
      ])
      return { anime, manga, games }
    },
  })

  const recommendations = useMemo(() => {
    if (!candidates.data || !plan || !items) return []

    // Anything already in the library or favorites is not a recommendation.
    const owned = { anime: new Set<string>(), manga: new Set<string>(), game: new Set<string>() }
    for (const item of items) owned[item.content_type].add(item.external_id)
    for (const favorite of favorites ?? []) owned[favorite.content_type].add(favorite.external_id)

    const common = { weights: plan.weights, mood }
    return interleave([
      rankMedia(candidates.data.anime, { ...common, type: 'anime', exclude: owned.anime, limit: ANIME_COUNT }),
      rankGames(candidates.data.games, owned.game, mood, GAME_COUNT),
      rankMedia(candidates.data.manga, { ...common, type: 'manga', exclude: owned.manga, limit: MANGA_COUNT }),
    ])
  }, [candidates.data, plan, items, favorites, mood])

  return { recommendations, isLoading: !isReady || candidates.isPending }
}
