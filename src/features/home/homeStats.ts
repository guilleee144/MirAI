// src/features/home/homeStats.ts
// Pure functions that turn the library into what the Home shows: the "Continue" row and
// the recent-activity feed. No React, no network.
import { getStatusLabel, type LibraryType } from '@/features/library/constants'
import type { FavoriteRow } from '@/features/library/hooks/useFavorite'
import type { HomeItem } from './homeData'

const DAY_MS = 24 * 60 * 60 * 1000
const ACTIVITY_WINDOW_MS = 30 * DAY_MS

function readNumber(item: HomeItem, key: string): number {
  const metadata = item.metadata as Record<string, unknown> | null
  const value = metadata?.[key]
  return typeof value === 'number' ? value : 0
}

function isFromApp(item: HomeItem): boolean {
  const metadata = item.metadata as Record<string, unknown> | null
  return metadata?.['source'] === 'app'
}

const recentHours = (item: HomeItem) => readNumber(item, 'playtime_2weeks')
const totalHours = (item: HomeItem) => readNumber(item, 'playtime_hours')

export function formatHours(hours: number): string {
  return hours >= 10 ? String(Math.round(hours)) : String(Math.round(hours * 10) / 10)
}

export function formatRelative(iso: string, now = Date.now()): string {
  const minutes = Math.floor(Math.max(now - new Date(iso).getTime(), 0) / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  if (days < 30) return `${Math.floor(days / 7)}w ago`
  return `${Math.floor(days / 30)}mo ago`
}

// ── Continue ──────────────────────────────────────────────────────────────────

export interface ContinueEntry {
  item: HomeItem
  subtitle: string
}

function isContinuable(item: HomeItem): boolean {
  if (item.content_type === 'game') {
    // Played in the last two weeks counts even if Steam never marked it "playing".
    return item.status === 'watching' || (recentHours(item) > 0 && item.status !== 'completed' && item.status !== 'dropped')
  }
  return item.status === 'watching'
}

function continueSubtitle(item: HomeItem): string {
  if (item.content_type === 'game') {
    const recent = recentHours(item)
    return recent > 0 ? `${formatHours(recent)}h this fortnight` : `${formatHours(totalHours(item))}h played`
  }
  const progress = item.progress ?? 0
  if (progress <= 0) return 'Just started'
  return item.content_type === 'manga' ? `Chapter ${progress}` : `Episode ${progress}`
}

/** What the user is in the middle of: games they played lately mixed with anime and manga in progress. */
export function buildContinue(items: HomeItem[], limit = 8): ContinueEntry[] {
  const games = items
    .filter((item) => item.content_type === 'game' && isContinuable(item))
    .sort((a, b) => recentHours(b) - recentHours(a) || totalHours(b) - totalHours(a))

  const reading = items
    .filter((item) => item.content_type !== 'game' && isContinuable(item))
    .sort((a, b) => (b.updated_at ?? '').localeCompare(a.updated_at ?? '') || (b.progress ?? 0) - (a.progress ?? 0))

  // Alternate so one type does not push the others out of the first screen.
  const mixed: HomeItem[] = []
  for (let i = 0; i < Math.max(games.length, reading.length) && mixed.length < limit; i++) {
    if (reading[i]) mixed.push(reading[i])
    if (games[i] && mixed.length < limit) mixed.push(games[i])
  }

  return mixed.map((item) => ({ item, subtitle: continueSubtitle(item) }))
}

// ── Activity ──────────────────────────────────────────────────────────────────

export interface ActivityEntry {
  key: string
  type: LibraryType
  externalId: string
  title: string
  cover: string | null
  text: string
  /** Relative time, or null when the source has no timestamp (Steam's "last 2 weeks"). */
  time: string | null
}

/**
 * Only events with a trustworthy source: recent Steam playtime, titles added from inside
 * the app, and new favorites. `updated_at` is not used: every sync rewrites it.
 */
export function buildActivity(items: HomeItem[], favorites: FavoriteRow[], now = Date.now(), limit = 5): ActivityEntry[] {
  const played: ActivityEntry[] = items
    .filter((item) => item.content_type === 'game' && recentHours(item) > 0)
    .sort((a, b) => recentHours(b) - recentHours(a))
    .slice(0, 2)
    .map((item) => ({
      key: `played-${item.id}`,
      type: 'game' as const,
      externalId: item.external_id,
      title: item.title,
      cover: item.cover_image,
      text: `Played ${formatHours(recentHours(item))}h in the last 2 weeks`,
      time: null,
    }))

  const dated: (ActivityEntry & { at: number })[] = []

  for (const item of items) {
    if (!isFromApp(item) || !item.created_at) continue
    const at = new Date(item.created_at).getTime()
    if (now - at > ACTIVITY_WINDOW_MS) continue
    dated.push({
      key: `added-${item.id}`,
      type: item.content_type,
      externalId: item.external_id,
      title: item.title,
      cover: item.cover_image,
      text: `Added to your list · ${getStatusLabel(item.content_type, item.status)}`,
      time: formatRelative(item.created_at, now),
      at,
    })
  }

  for (const favorite of favorites) {
    const at = new Date(favorite.created_at).getTime()
    if (now - at > ACTIVITY_WINDOW_MS) continue
    dated.push({
      key: `favorite-${favorite.id}`,
      type: favorite.content_type,
      externalId: favorite.external_id,
      title: favorite.title,
      cover: favorite.cover_image,
      text: 'Added to favorites',
      time: formatRelative(favorite.created_at, now),
      at,
    })
  }

  dated.sort((a, b) => b.at - a.at)
  return [...played, ...dated].slice(0, limit)
}
