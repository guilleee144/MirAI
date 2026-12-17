// src/components/ui/Poster.tsx
// Vertical (2:3) cover for anime, manga and games, with an optional type badge.
// Games go through GameImage so a broken Steam URL falls back to the next source.
import { Image, Text, View } from 'react-native'
import LinearGradient from 'react-native-linear-gradient'
import { GameImage } from './GameImage'
import type { LibraryType } from '@/features/library/constants'

interface PosterProps {
  type: LibraryType
  /** Image URLs in order of preference (anime / manga only use the first). */
  sources: string[]
  width: number
  height: number
  badge?: string
}

export function Poster({ type, sources, width, height, badge }: PosterProps) {
  const size = { width, height }

  return (
    <View style={{ width, height, borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', backgroundColor: '#1B2133' }}>
      {sources.length === 0 ? (
        <LinearGradient colors={['#1B2133', '#0B0F17']} style={size} />
      ) : type === 'game' ? (
        <GameImage sources={sources} style={size} />
      ) : (
        <Image source={{ uri: sources[0] }} style={size} resizeMode="cover" />
      )}

      {badge && (
        <View style={{ position: 'absolute', top: 6, left: 6, backgroundColor: 'rgba(11,15,23,0.78)', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 }}>
          <Text style={{ color: '#fff', fontSize: 9, fontWeight: '700', letterSpacing: 0.4 }}>{badge}</Text>
        </View>
      )}
    </View>
  )
}
