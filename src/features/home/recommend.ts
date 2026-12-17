// src/features/home/recommend.ts
// Local recommendation rules (no AI calls, free and instant). Two steps:
//   1. buildPlan: which genres to fetch candidates for (taste + current mood)
//   2. rank*:     score the candidates, drop what the user already has, explain each pick
// Pure functions only: the network lives in hooks/useRecommendations.ts.
import { formatScore, getTitle, type AniListMedia } from '@/services/anilist'
import { buildPosterSources, STEAM_GENRE_TAGS, type StoreGame } from '@/services/steamStore'
import type { TasteData } from '@/features/profile/profileStats'
import type { LibraryType } from '@/features/library/constants'
import type { MoodOption } from './moods'

export interface Recommendation {
  key: string
  type: LibraryType
  id: string
  title: string
  imageSources: string[]
  /** Score for anime / manga, price for games. */
  caption: string
  /** One line saying why this was picked. */
  reason: string
}

const MOOD_BOOST = 0.6 // a mood genre counts about as much as a strong taste genre
const MEDIA_GENRE_LIMIT = 4
const GAME_GENRE_LIMIT = 2

export interface GamePlanGenre {
  genre: string
  tagId: number
  fromMood: boolean
}

export interface RecommendationPlan {
  /** Taste weight (0-1, plus the mood boost) per anime / manga genre. */
  weights: Map<string, number>
  /** Genres the candidate pool is fetched for. Empty = no signal yet, use trending. */
  mediaGenres: string[]
  gameGenres: GamePlanGenre[]
  /** Changes whenever the candidates to fetch change (used in the query key). */
  signature: string
}

export function buildPlan(taste: TasteData, mood: MoodOption | null): RecommendationPlan {
  const weights = new Map<string, number>()
  for (const datum of taste.animeManga) weights.set(datum.label, datum.value / 100)
  for (const genre of mood?.mediaGenres ?? []) weights.set(genre, (weights.get(genre) ?? 0) + MOOD_BOOST)

  const mediaGenres = [...weights.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, MEDIA_GENRE_LIMIT)
    .map(([genre]) => genre)

  const gameGenres: GamePlanGenre[] = []
  const addGame = (genre: string, fromMood: boolean) => {
    const tagId = STEAM_GENRE_TAGS[genre.toLowerCase()]
    const isDuplicate = gameGenres.some((entry) => entry.tagId === tagId)
    if (!tagId || isDuplicate || gameGenres.length >= GAME_GENRE_LIMIT) return
    gameGenres.push({ genre, tagId, fromMood })
  }

  // One slot for the mood (first genre Steam can filter by), the rest from what they play.
  const moodGenre = mood?.gameGenres.find((genre) => STEAM_GENRE_TAGS[genre.toLowerCase()])
  if (moodGenre) addGame(moodGenre, true)
  for (const datum of taste.games) addGame(datum.label, false)

  return {
    weights,
    mediaGenres,
    gameGenres,
    signature: `${mediaGenres.join(',')}|${gameGenres.map((entry) => entry.tagId).join(',')}`,
  }
}

// ── Anime & manga ─────────────────────────────────────────────────────────────

interface RankMediaOptions {
  type: 'anime' | 'manga'
  weights: Map<string, number>
  mood: MoodOption | null
  /** external ids to leave out (library + favorites of this type). */
  exclude: Set<string>
  limit: number
}

function mediaReason(sharedTaste: string[], sharedMood: string[], mood: MoodOption | null, hasSignal: boolean): string {
  if (mood && sharedMood.length > 0) return `Fits your ${mood.label.toLowerCase()} mood`
  if (sharedTaste.length > 0) return `Because you like ${sharedTaste.slice(0, 2).join(' & ')}`
  return hasSignal ? 'Well rated in your genres' : 'Trending right now'
}

export function rankMedia(pool: AniListMedia[], options: RankMediaOptions): Recommendation[] {
  const { type, weights, mood, exclude, limit } = options
  const moodGenres = new Set(mood?.mediaGenres ?? [])
  const hasSignal = weights.size > 0
  const seen = new Set<number>()
  const scored: { media: AniListMedia; score: number; reason: string }[] = []

  for (const media of pool) {
    if (seen.has(media.id) || exclude.has(String(media.id))) continue
    seen.add(media.id)

    let affinity = 0
    const sharedTaste: string[] = []
    const sharedMood: string[] = []
    for (const genre of media.genres) {
      const weight = weights.get(genre) ?? 0
      if (weight > 0) {
        affinity += weight
        if (!moodGenres.has(genre) || weight > MOOD_BOOST) sharedTaste.push(genre)
      }
      if (moodGenres.has(genre)) sharedMood.push(genre)
    }
    sharedTaste.sort((a, b) => (weights.get(b) ?? 0) - (weights.get(a) ?? 0))

    const quality = (media.averageScore ?? 0) / 100
    const reach = Math.min(Math.log10(Math.max(media.popularity, 1)) / 6, 1)
    scored.push({ media, score: affinity + quality * 0.6 + reach * 0.2, reason: mediaReason(sharedTaste, sharedMood, mood, hasSignal) })
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ media, reason }) => ({
      key: `${type}-${media.id}`,
      type,
      id: String(media.id),
      title: getTitle(media),
      imageSources: [media.coverImage.large],
      caption: `★ ${formatScore(media.averageScore)}`,
      reason,
    }))
}

// ── Games ─────────────────────────────────────────────────────────────────────

export interface GamePool {
  /** null = the generic top sellers (no taste signal). */
  plan: GamePlanGenre | null
  games: StoreGame[]
}

export function rankGames(pools: GamePool[], exclude: Set<string>, mood: MoodOption | null, limit: number): Recommendation[] {
  const result: Recommendation[] = []
  const seen = new Set<number>()

  // Round-robin over the pools so each genre gets its share of the slots.
  const longest = Math.max(0, ...pools.map((pool) => pool.games.length))
  for (let i = 0; i < longest && result.length < limit; i++) {
    for (const pool of pools) {
      const game = pool.games[i]
      if (!game || seen.has(game.id) || exclude.has(String(game.id)) || result.length >= limit) continue
      seen.add(game.id)

      const reason = !pool.plan
        ? 'Trending on Steam'
        : pool.plan.fromMood && mood
          ? `Fits your ${mood.label.toLowerCase()} mood`
          : `Top seller in ${pool.plan.genre}`

      result.push({
        key: `game-${game.id}`,
        type: 'game',
        id: String(game.id),
        title: game.name,
        imageSources: buildPosterSources(game.id, game.image),
        caption: game.price ?? '',
        reason,
      })
    }
  }

  return result
}

/** Alternates the lists (anime, game, manga, anime...) so the row is not three blocks. */
export function interleave(lists: Recommendation[][]): Recommendation[] {
  const result: Recommendation[] = []
  const longest = Math.max(0, ...lists.map((list) => list.length))
  for (let i = 0; i < longest; i++) {
    for (const list of lists) if (list[i]) result.push(list[i])
  }
  return result
}
