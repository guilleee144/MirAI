// src/features/home/components/ContinueRow.tsx
// What the user is in the middle of. Hidden when there is nothing in progress.
import { memo } from 'react'
import { ScrollView, Text, TouchableOpacity, View } from 'react-native'
import { Poster } from '@/components/ui/Poster'
import { buildPosterSources } from '@/services/steamStore'
import { LIBRARY_TABS } from '@/features/library/constants'
import type { ContinueEntry } from '../homeStats'
import { useOpenTitle } from '../hooks/useHomeNavigation'

const CARD_WIDTH = 112
const CARD_HEIGHT = 168

const TYPE_BADGE: Record<string, string> = Object.fromEntries(LIBRARY_TABS.map((tab) => [tab.id, tab.label.toUpperCase()]))

const ContinueCard = memo(function ContinueCard({ entry }: { entry: ContinueEntry }) {
  const openTitle = useOpenTitle()
  const { item, subtitle } = entry
  const sources =
    item.content_type === 'game' ? buildPosterSources(item.external_id, item.cover_image) : item.cover_image ? [item.cover_image] : []

  return (
    <TouchableOpacity activeOpacity={0.85} onPress={() => openTitle(item.content_type, item.external_id)} style={{ width: CARD_WIDTH }}>
      <Poster type={item.content_type} sources={sources} width={CARD_WIDTH} height={CARD_HEIGHT} badge={TYPE_BADGE[item.content_type]} />
      <Text style={{ color: '#fff', fontSize: 12, fontWeight: '600', marginTop: 8 }} numberOfLines={2}>
        {item.title}
      </Text>
      <Text style={{ color: '#00D1FF', fontSize: 11, marginTop: 2 }} numberOfLines={1}>
        {subtitle}
      </Text>
    </TouchableOpacity>
  )
})

export function ContinueRow({ entries }: { entries: ContinueEntry[] }) {
  if (entries.length === 0) return null

  return (
    <View style={{ marginTop: 28 }}>
      <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700', paddingHorizontal: 20, marginBottom: 14 }}>Continue</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>
        {entries.map((entry) => (
          <ContinueCard key={entry.item.id} entry={entry} />
        ))}
      </ScrollView>
    </View>
  )
}
