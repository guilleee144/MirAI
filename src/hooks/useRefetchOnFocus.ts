// src/hooks/useRefetchOnFocus.ts
// Tab screens stay mounted, so data changed on another tab would stay stale.
// Calls `refetch` every time the screen regains focus, except the first one (the
// screen has just loaded its data on mount).
import { useCallback, useRef } from 'react'
import { useFocusEffect } from '@react-navigation/native'

export function useRefetchOnFocus(refetch: () => void) {
  const isFirstFocus = useRef(true)

  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false
        return
      }
      refetch()
    }, [refetch])
  )
}
