// src/features/home/moods.ts
// Single source of truth for moods: label, colour and the genres that fit each one.
// Used by the mood picker (Home), Edit Profile and the recommendation engine.
import type { Database } from '@/types/supabase'

export type Mood = Database['public']['Enums']['mood_type']

export interface MoodOption {
  id: Mood
  label: string
  color: string
  /** AniList genres that fit this mood: they bias anime and manga picks. */
  mediaGenres: string[]
  /** Steam genres that fit this mood: they bias game picks. */
  gameGenres: string[]
}

export const MOODS: MoodOption[] = [
  { id: 'energetic', label: 'Energetic', color: '#FFB347', mediaGenres: ['Action', 'Sports', 'Adventure'], gameGenres: ['Action', 'Racing', 'Sports'] },
  { id: 'calm', label: 'Calm', color: '#00D1FF', mediaGenres: ['Slice of Life', 'Music', 'Fantasy'], gameGenres: ['Simulation', 'Casual'] },
  { id: 'excited', label: 'Excited', color: '#6C5CE7', mediaGenres: ['Adventure', 'Sci-Fi', 'Fantasy'], gameGenres: ['Adventure', 'RPG'] },
  { id: 'intense', label: 'Intense', color: '#FF6B6B', mediaGenres: ['Thriller', 'Psychological', 'Horror'], gameGenres: ['Action', 'Strategy'] },
  { id: 'happy', label: 'Happy', color: '#2EE59D', mediaGenres: ['Comedy', 'Slice of Life', 'Romance'], gameGenres: ['Casual', 'Simulation'] },
  { id: 'melancholic', label: 'Melancholic', color: '#7B8496', mediaGenres: ['Drama', 'Psychological', 'Romance'], gameGenres: ['Adventure', 'Indie'] },
]

export function findMood(id: Mood | null | undefined): MoodOption | null {
  return MOODS.find((mood) => mood.id === id) ?? null
}
