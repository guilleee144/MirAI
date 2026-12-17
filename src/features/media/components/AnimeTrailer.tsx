// src/features/media/components/AnimeTrailer.tsx
// Trailer card for an anime. AniList only gives us a YouTube / Dailymotion id, so YouTube
// plays in an in-app modal (YouTube iframe player) and anything else opens externally.
// Renders nothing when the title has no trailer (most manga, older or obscure anime).
import { useState } from 'react'
import { Dimensions, Image, Linking, Modal, StatusBar, Text, TouchableOpacity, View } from 'react-native'
import YoutubePlayer from 'react-native-youtube-iframe'

const { width: SCREEN_WIDTH } = Dimensions.get('window')
const PLAYER_HEIGHT = Math.round((SCREEN_WIDTH * 9) / 16)

interface AnimeTrailerProps {
  trailer: { id: string; site: string } | null
}

function externalUrl(trailer: { id: string; site: string }): string {
  return trailer.site.toLowerCase() === 'dailymotion'
    ? `https://www.dailymotion.com/video/${trailer.id}`
    : `https://www.youtube.com/watch?v=${trailer.id}`
}

function TrailerModal({ videoId, fallbackUrl, onClose }: { videoId: string; fallbackUrl: string; onClose: () => void }) {
  const [hasError, setHasError] = useState(false)

  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: '#000', justifyContent: 'center' }}>
        {!hasError && (
          <YoutubePlayer
            height={PLAYER_HEIGHT}
            width={SCREEN_WIDTH}
            videoId={videoId}
            play
            onError={() => setHasError(true)}
            initialPlayerParams={{ controls: true, modestbranding: true, rel: false }}
          />
        )}

        {hasError && (
          <View style={{ height: PLAYER_HEIGHT, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 }}>
            <Text style={{ color: '#B8C1D1', fontSize: 14, textAlign: 'center' }}>This trailer can't be played inside the app.</Text>
          </View>
        )}

        <View style={{ alignItems: 'center', marginTop: 20 }}>
          <TouchableOpacity
            onPress={() => Linking.openURL(fallbackUrl).catch(() => undefined)}
            activeOpacity={0.8}
            style={{
              backgroundColor: hasError ? '#6C5CE7' : 'rgba(255,255,255,0.08)',
              borderRadius: 10,
              paddingHorizontal: 18,
              paddingVertical: 10,
            }}
          >
            <Text style={{ color: '#fff', fontSize: 13, fontWeight: '600' }}>Open in YouTube</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={onClose}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          style={{
            position: 'absolute',
            top: (StatusBar.currentHeight ?? 0) + 16,
            right: 20,
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: 'rgba(255,255,255,0.12)',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ color: '#fff', fontSize: 16 }}>✕</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  )
}

export function AnimeTrailer({ trailer }: AnimeTrailerProps) {
  const [isOpen, setIsOpen] = useState(false)

  if (!trailer?.id) return null

  const isYoutube = trailer.site.toLowerCase() === 'youtube'
  const thumbnail = isYoutube
    ? `https://img.youtube.com/vi/${trailer.id}/hqdefault.jpg`
    : `https://www.dailymotion.com/thumbnail/video/${trailer.id}`

  const handlePress = () => {
    if (isYoutube) setIsOpen(true)
    else Linking.openURL(externalUrl(trailer)).catch(() => undefined)
  }

  return (
    <View style={{ marginBottom: 24 }}>
      <Text style={{ color: '#fff', fontSize: 15, fontWeight: '700', marginBottom: 12 }}>Trailer</Text>

      <TouchableOpacity activeOpacity={0.85} onPress={handlePress}>
        <View
          style={{
            width: '100%',
            aspectRatio: 16 / 9,
            borderRadius: 14,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.08)',
            backgroundColor: '#1B2133',
          }}
        >
          <Image source={{ uri: thumbnail }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(11,15,23,0.35)' }}>
            <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(108,92,231,0.9)', alignItems: 'center', justifyContent: 'center', paddingLeft: 4 }}>
              <Text style={{ color: '#fff', fontSize: 22 }}>▶</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>

      {isOpen && <TrailerModal videoId={trailer.id} fallbackUrl={externalUrl(trailer)} onClose={() => setIsOpen(false)} />}
    </View>
  )
}
