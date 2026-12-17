// src/features/library/components/FavoriteButton.tsx
import { TouchableOpacity, View } from 'react-native'
import { Icon } from '@/components/ui/Icon'
import { useIsFavorite, useToggleFavorite, type FavoriteTarget } from '../hooks/useFavorite'

const HEART = '#FF6B8A'

export function FavoriteButton({ target }: { target: FavoriteTarget }) {
  const { data: isFavorite = false } = useIsFavorite(target)
  const toggle = useToggleFavorite(target)

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
      onPress={() => toggle.mutate(!isFavorite)}
    >
      <View
        style={{
          width: 48,
          height: 48,
          borderRadius: 12,
          backgroundColor: isFavorite ? 'rgba(255,107,138,0.12)' : '#141826',
          borderWidth: 1,
          borderColor: isFavorite ? 'rgba(255,107,138,0.45)' : 'rgba(255,255,255,0.08)',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name="heart" size={22} color={isFavorite ? HEART : '#B8C1D1'} filled={isFavorite} />
      </View>
    </TouchableOpacity>
  )
}
