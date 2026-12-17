// src/features/profile/FavoritesSection.tsx
// Horizontal row of the user's favorites on the Profile. Tapping one opens its detail.
import { memo } from 'react'
import { ScrollView, Text, TouchableOpacity, View } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { Poster } from '@/components/ui/Poster'
import { useFavorites, type FavoriteRow } from '@/features/library/hooks/useFavorite'
import { buildPosterSources } from '@/services/steamStore'

const CARD_WIDTH = 96
const CARD_HEIGHT = 144 // 2:3 poster

function posterSources(favorite: FavoriteRow): string[] {
  if (favorite.content_type === 'game') return buildPosterSources(favorite.external_id, favorite.cover_image)
  return favorite.cover_image ? [favorite.cover_image] : []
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
      <Poster type={favorite.content_type} sources={posterSources(favorite)} width={CARD_WIDTH} height={CARD_HEIGHT} />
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
