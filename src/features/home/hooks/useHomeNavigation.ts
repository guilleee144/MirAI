// src/features/home/hooks/useHomeNavigation.ts
// Typed navigation for the Home: tabs (Chat, Discover, Profile...) and the stack screens
// it opens (title details).
import { useCallback } from 'react'
import { useNavigation, type NavigationProp } from '@react-navigation/native'
import type { AppStackParamList, AppTabParamList } from '@/app/navigation/types'
import type { LibraryType } from '@/features/library/constants'

type HomeNavigation = NavigationProp<AppStackParamList & AppTabParamList>

export function useHomeNavigation() {
  return useNavigation<HomeNavigation>()
}

/** Opens the detail screen of an anime, manga or game. */
export function useOpenTitle() {
  const navigation = useHomeNavigation()
  return useCallback(
    (type: LibraryType, externalId: string) => {
      if (type === 'game') navigation.navigate('GameDetail', { id: externalId })
      else navigation.navigate('MediaDetail', { id: externalId, type: type.toUpperCase() })
    },
    [navigation]
  )
}
