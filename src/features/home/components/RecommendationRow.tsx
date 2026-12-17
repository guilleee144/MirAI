// src/features/home/components/RecommendationRow.tsx
import { memo } from 'react'
import { ScrollView, Text, TouchableOpacity, View } from 'react-native'
import { Poster } from '@/components/ui/Poster'
import { LIBRARY_TABS } from '@/features/library/constants'
import type { Recommendation } from '../recommend'
import type { MoodOption } from '../moods'
import { useHomeNavigation, useOpenTitle } from '../hooks/useHomeNavigation'

const CARD_WIDTH = 130
const CARD_HEIGHT = 190
const SKELETON_COUNT = 3

const TYPE_BADGE: Record<string, string> = Object.fromEntries(LIBRARY_TABS.map((tab) => [tab.id, tab.label.toUpperCase()]))

const RecommendationCard = memo(function RecommendationCard({ recommendation }: { recommendation: Recommendation }) {
  const openTitle = useOpenTitle()

  return (
    <TouchableOpacity activeOpacity={0.85} onPress={() => openTitle(recommendation.type, recommendation.id)} style={{ width: CARD_WIDTH }}>
      <Poster
        type={recommendation.type}
        sources={recommendation.imageSources}
        width={CARD_WIDTH}
        height={CARD_HEIGHT}
        badge={TYPE_BADGE[recommendation.type]}
      />
      <Text style={{ color: '#fff', fontSize: 12, fontWeight: '600', marginTop: 8 }} numberOfLines={2}>
        {recommendation.title}
      </Text>
      {recommendation.caption !== '' && (
        <Text style={{ color: '#FFB347', fontSize: 11, marginTop: 2 }} numberOfLines={1}>
          {recommendation.caption}
        </Text>
      )}
      <Text style={{ color: '#7B8496', fontSize: 11, marginTop: 2, lineHeight: 15 }} numberOfLines={2}>
        {recommendation.reason}
      </Text>
    </TouchableOpacity>
  )
})

function SkeletonCard() {
  return (
    <View style={{ width: CARD_WIDTH }}>
      <View style={{ width: CARD_WIDTH, height: CARD_HEIGHT, borderRadius: 12, backgroundColor: '#141826', borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' }} />
      <View style={{ width: CARD_WIDTH * 0.8, height: 10, borderRadius: 5, backgroundColor: '#141826', marginTop: 10 }} />
      <View style={{ width: CARD_WIDTH * 0.5, height: 10, borderRadius: 5, backgroundColor: '#141826', marginTop: 6 }} />
    </View>
  )
}

interface RecommendationRowProps {
  recommendations: Recommendation[]
  isLoading: boolean
  mood: MoodOption | null
}

export function RecommendationRow({ recommendations, isLoading, mood }: RecommendationRowProps) {
  const navigation = useHomeNavigation()

  if (!isLoading && recommendations.length === 0) return null

  return (
    <View style={{ marginTop: 28 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingHorizontal: 20, marginBottom: 14 }}>
        <View style={{ flex: 1, paddingRight: 12 }}>
          <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700' }}>Picked for you</Text>
          <Text style={{ color: '#7B8496', fontSize: 12, marginTop: 2 }}>
            {mood ? `Tuned to your ${mood.label.toLowerCase()} mood` : 'Based on your taste'}
          </Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('Discover')}>
          <Text style={{ color: '#6C5CE7', fontSize: 13 }}>See all</Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>
        {isLoading
          ? Array.from({ length: SKELETON_COUNT }, (_, index) => <SkeletonCard key={index} />)
          : recommendations.map((recommendation) => <RecommendationCard key={recommendation.key} recommendation={recommendation} />)}
      </ScrollView>
    </View>
  )
}
