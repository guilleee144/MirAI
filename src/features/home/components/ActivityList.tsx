// src/features/home/components/ActivityList.tsx
import { Text, TouchableOpacity, View } from 'react-native'
import { Poster } from '@/components/ui/Poster'
import { buildPosterSources } from '@/services/steamStore'
import type { ActivityEntry } from '../homeStats'
import { useHomeNavigation, useOpenTitle } from '../hooks/useHomeNavigation'

function ActivityRow({ entry, isLast }: { entry: ActivityEntry; isLast: boolean }) {
  const openTitle = useOpenTitle()
  const sources = entry.type === 'game' ? buildPosterSources(entry.externalId, entry.cover) : entry.cover ? [entry.cover] : []

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => openTitle(entry.type, entry.externalId)}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 12,
        borderBottomWidth: isLast ? 0 : 1,
        borderBottomColor: 'rgba(255,255,255,0.05)',
      }}
    >
      <Poster type={entry.type} sources={sources} width={36} height={54} />
      <View style={{ flex: 1 }}>
        <Text style={{ color: '#fff', fontSize: 13, fontWeight: '600' }} numberOfLines={1}>
          {entry.title}
        </Text>
        <Text style={{ color: '#7B8496', fontSize: 12, marginTop: 3 }} numberOfLines={1}>
          {entry.text}
        </Text>
      </View>
      {entry.time && <Text style={{ color: '#7B8496', fontSize: 11 }}>{entry.time}</Text>}
    </TouchableOpacity>
  )
}

export function ActivityList({ entries }: { entries: ActivityEntry[] }) {
  const navigation = useHomeNavigation()

  return (
    <View style={{ paddingHorizontal: 20, marginTop: 28 }}>
      <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700', marginBottom: 14 }}>Recent activity</Text>

      {entries.length === 0 ? (
        <View style={{ backgroundColor: '#141826', borderRadius: 16, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' }}>
          <Text style={{ color: '#7B8496', fontSize: 14, textAlign: 'center' }}>
            Add titles to your list or mark favorites and your latest moves will show up here.
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Discover')} style={{ marginTop: 12 }}>
            <Text style={{ color: '#6C5CE7', fontSize: 14, fontWeight: '600' }}>Discover content →</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={{ backgroundColor: '#141826', borderRadius: 16, paddingHorizontal: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' }}>
          {entries.map((entry, index) => (
            <ActivityRow key={entry.key} entry={entry} isLast={index === entries.length - 1} />
          ))}
        </View>
      )}
    </View>
  )
}
