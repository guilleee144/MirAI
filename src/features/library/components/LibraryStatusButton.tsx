// src/features/library/components/LibraryStatusButton.tsx
// The "+ Add to list" button of a detail screen. Once the title is in the library it
// shows its status; tapping opens a sheet to change the status or remove it.
import { useState } from 'react'
import { ActivityIndicator, Modal, Pressable, Text, TouchableOpacity, View } from 'react-native'
import LinearGradient from 'react-native-linear-gradient'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { getStatusLabel, STATUS_COLORS, STATUS_FILTER_ORDER, type LibraryType, type TrackingStatus } from '../constants'
import { useLibraryEntry, useRemoveLibraryEntry, useSetLibraryStatus, type LibraryTarget } from '../hooks/useLibraryEntry'
import { getPlaytimeHours, type TrackingItem } from '../libraryStats'

function getProgressLabel(entry: TrackingItem, type: LibraryType): string {
  if (type === 'game') {
    const hours = getPlaytimeHours(entry)
    return hours > 0 ? `${hours}h` : ''
  }
  const progress = entry.progress ?? 0
  if (progress <= 0 || entry.status === 'completed' || entry.status === 'plan_to_watch') return ''
  return `${type === 'manga' ? 'Ch' : 'Ep'} ${progress}`
}

export function LibraryStatusButton({ target }: { target: LibraryTarget }) {
  const insets = useSafeAreaInsets()
  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const { data: entry, isLoading } = useLibraryEntry(target.contentType, target.externalId)
  const setStatus = useSetLibraryStatus(target)
  const remove = useRemoveLibraryEntry(target)

  const isBusy = setStatus.isPending || remove.isPending
  const error = setStatus.error ?? remove.error
  const currentStatus = entry?.status ?? null

  const closeSheet = () => {
    if (isBusy) return
    setIsSheetOpen(false)
    setStatus.reset()
    remove.reset()
  }

  const chooseStatus = (status: TrackingStatus) => {
    if (status === currentStatus) return closeSheet()
    setStatus.mutate(status, { onSuccess: () => setIsSheetOpen(false) })
  }

  const removeEntry = () => remove.mutate(undefined, { onSuccess: () => setIsSheetOpen(false) })

  // Same size in every state, so the row never jumps while the entry loads.
  const buttonStyle = { flex: 1, borderRadius: 12, paddingVertical: 14, alignItems: 'center' as const, justifyContent: 'center' as const, minHeight: 48 }

  const progress = entry ? getProgressLabel(entry, target.contentType) : ''

  return (
    <>
      {isLoading ? (
        <View style={[buttonStyle, { backgroundColor: '#141826', borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' }]}>
          <ActivityIndicator color="#6C5CE7" />
        </View>
      ) : entry ? (
        <TouchableOpacity style={{ flex: 1 }} activeOpacity={0.85} onPress={() => setIsSheetOpen(true)}>
          <View style={[buttonStyle, { backgroundColor: '#141826', borderWidth: 1, borderColor: `${STATUS_COLORS[entry.status ?? 'plan_to_watch']}66` }]}>
            <Text style={{ color: STATUS_COLORS[entry.status ?? 'plan_to_watch'], fontSize: 14, fontWeight: '600' }}>
              ✓ {getStatusLabel(target.contentType, entry.status)}
              {progress ? ` · ${progress}` : ''}  ▾
            </Text>
          </View>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={{ flex: 1 }} activeOpacity={0.85} onPress={() => setIsSheetOpen(true)}>
          <LinearGradient colors={['#6C5CE7', '#8B7FF0']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={buttonStyle}>
            <Text style={{ color: '#fff', fontSize: 14, fontWeight: '600' }}>
              {target.contentType === 'game' ? '+ Add to library' : '+ Add to list'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      )}

      <Modal visible={isSheetOpen} transparent animationType="fade" statusBarTranslucent onRequestClose={closeSheet}>
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' }} onPress={closeSheet}>
          {/* Inner Pressable swallows taps so touching the sheet does not close it. */}
          <Pressable
            onPress={() => undefined}
            style={{
              backgroundColor: '#141826',
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              paddingTop: 14,
              paddingHorizontal: 20,
              paddingBottom: insets.bottom + 16,
              borderTopWidth: 1,
              borderColor: 'rgba(255,255,255,0.08)',
            }}
          >
            <View style={{ alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.15)', marginBottom: 16 }} />
            <Text style={{ color: '#fff', fontSize: 17, fontWeight: '700' }}>{entry ? 'Update status' : 'Add to your list'}</Text>
            <Text style={{ color: '#7B8496', fontSize: 13, marginTop: 2, marginBottom: 12 }} numberOfLines={1}>
              {target.title}
            </Text>

            {STATUS_FILTER_ORDER.map((status) => {
              const selected = status === currentStatus
              const isThisPending = setStatus.isPending && setStatus.variables === status
              return (
                <TouchableOpacity key={status} activeOpacity={0.8} disabled={isBusy} onPress={() => chooseStatus(status)}>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 12,
                      paddingVertical: 14,
                      paddingHorizontal: 14,
                      marginBottom: 6,
                      borderRadius: 14,
                      backgroundColor: selected ? `${STATUS_COLORS[status]}1A` : 'transparent',
                      borderWidth: 1,
                      borderColor: selected ? `${STATUS_COLORS[status]}55` : 'rgba(255,255,255,0.06)',
                    }}
                  >
                    <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: STATUS_COLORS[status] }} />
                    <Text style={{ flex: 1, color: selected ? '#fff' : '#B8C1D1', fontSize: 15, fontWeight: selected ? '700' : '500' }}>
                      {getStatusLabel(target.contentType, status)}
                    </Text>
                    {isThisPending ? <ActivityIndicator size="small" color={STATUS_COLORS[status]} /> : selected ? <Text style={{ color: STATUS_COLORS[status], fontSize: 15 }}>✓</Text> : null}
                  </View>
                </TouchableOpacity>
              )
            })}

            {entry && (
              <TouchableOpacity activeOpacity={0.8} disabled={isBusy} onPress={removeEntry} style={{ marginTop: 6 }}>
                <View style={{ alignItems: 'center', paddingVertical: 14, borderRadius: 14, backgroundColor: 'rgba(255,107,107,0.08)', borderWidth: 1, borderColor: 'rgba(255,107,107,0.2)' }}>
                  {remove.isPending ? (
                    <ActivityIndicator size="small" color="#FF6B6B" />
                  ) : (
                    <Text style={{ color: '#FF6B6B', fontSize: 14, fontWeight: '600' }}>Remove from my list</Text>
                  )}
                </View>
              </TouchableOpacity>
            )}

            {error && <Text style={{ color: '#FF6B6B', fontSize: 12, marginTop: 12, textAlign: 'center' }}>{error.message}</Text>}
          </Pressable>
        </Pressable>
      </Modal>
    </>
  )
}
