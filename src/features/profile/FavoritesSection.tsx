// src/features/profile/FavoritesSection.tsx
// Horizontal row of the user's favorites on the Profile. Tapping one opens its detail.
import { memo } from 'react'
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native'
import LinearGradient from 'react-native-linear-gradient'
import { useNavigation } from '@react-navigation/native'
import { GameImage } from '@/components/ui/GameImage'
import { useFavorites, type FavoriteRow } from '@/features/library/hooks/useFavorite'
import { buildImageSources } from '@/services/steamStore'

const CARD_WIDTH = 96
const CARD_HEIGHT = 144 // 2:3 poster

function posterSources(favorite: FavoriteRow): string[] {
  // Steam has a vertical poster for most games; the wide header is the fallback.
  const id = favorite.external_id
  return [
    `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${id}/library_600x900.jpg`,
    `https://cdn.akamai.steamstatic.com/steam/apps/${id}/library_600x900.jpg`,
    ...buildImageSources(id, favorite.cover_image),
  ]
}

const FavoriteCard = memo(function FavoriteCard({ favorite }: { favorite: FavoriteRow }) {
  const navigation = useNavigation()
  const isGame = favorite.content_type === 'game'

  const open = () => {
    if (isGame) navigation.navigate('GameDetail' as never, { id: favorite.external_id } as never)
    else navigation.navigate('MediaDetail' as never, { id: favorite.external_id, type: favorite.content_type.toUpperCase() } as never)
  }

  return (
    <TouchableOpacity activeOpacity={0.85} onPress={open} style={{ width: CARD_WIDTH }}>
      <View style={{ borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' }}>
        {isGame ? (
          <GameImage sources={posterSources(favorite)} style={{ width: CARD_WIDTH, height: CARD_HEIGHT }} />
        ) : favorite.cover_image ? (
          <Image source={{ uri: favorite.cover_image }} style={{ width: CARD_WIDTH, height: CARD_HEIGHT, backgroundColor: '#1B2133' }} resizeMode="cover" />
        ) : (
          <LinearGradient colors={['#1B2133', '#0B0F17']} style={{ width: CARD_WIDTH, height: CARD_HEIGHT }} />
        )}
      </View>
      <Text style={{ color: '#B8C1D1', fontSize: 11, marginTop: 6 }} numberOfLines={2}>
        {favorite.title}
      </Text>
    </TouchableOpacity>
  )
})

export function FavoritesSection() {
  const { data: favorites = [] } = useFavorites()

  return (
    <View style={{ marginTop: 28 }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 16 }}>
        <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700' }}>Favorites</Text>
        {favorites.length > 0 && <Text style={{ color: '#7B8496', fontSize: 12 }}>{favorites.length}</Text>}
      </View>

      {favorites.length === 0 ? (
        <Text style={{ color: '#7B8496', fontSize: 13, lineHeight: 19, paddingHorizontal: 20 }}>
          Tap the heart on any anime, manga or game to keep it here.
        </Text>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>
          {favorites.map((favorite) => (
            <FavoriteCard key={favorite.id} favorite={favorite} />
          ))}
        </ScrollView>
      )}
    </View>
  )
}
