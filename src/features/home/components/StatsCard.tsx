// src/features/home/components/StatsCard.tsx
// Level, rank and XP progress at a glance. Tapping it opens the Profile.
import { Text, TouchableOpacity, View } from 'react-native'
import LinearGradient from 'react-native-linear-gradient'
import type { LevelInfo } from '@/features/profile/profileStats'

interface StatsCardProps {
  level: LevelInfo
  rank: string
  totalXp: number
  animeCompleted: number
  mangaCompleted: number
  gamesPlayed: number
  onPress: () => void
}

function Counter({ value, label, color }: { value: number; label: string; color: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={{ color, fontSize: 18, fontWeight: '800' }}>{value}</Text>
      <Text style={{ color: '#7B8496', fontSize: 11, marginTop: 2 }}>{label}</Text>
    </View>
  )
}

export function StatsCard({ level, rank, totalXp, animeCompleted, mangaCompleted, gamesPlayed, onPress }: StatsCardProps) {
  const progress = Math.min(level.xpIntoLevel / level.xpForNext, 1)

  return (
    <TouchableOpacity activeOpacity={0.9} onPress={onPress} style={{ paddingHorizontal: 20, marginTop: 24 }}>
      <View style={{ backgroundColor: '#141826', borderRadius: 18, padding: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <LinearGradient colors={['#6C5CE7', '#00D1FF']} style={{ width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#fff', fontSize: 18, fontWeight: '800' }}>{level.level}</Text>
          </LinearGradient>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Text style={{ color: '#fff', fontSize: 15, fontWeight: '700' }}>{rank}</Text>
              <Text style={{ color: '#7B8496', fontSize: 11 }}>
                {level.xpIntoLevel} / {level.xpForNext} XP
              </Text>
            </View>
            <View style={{ height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.08)', marginTop: 8, overflow: 'hidden' }}>
              <LinearGradient
                colors={['#6C5CE7', '#00D1FF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{ width: `${Math.max(progress * 100, 3)}%`, height: 6, borderRadius: 3 }}
              />
            </View>
          </View>
        </View>

        <View style={{ flexDirection: 'row', marginTop: 16, paddingTop: 14, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.06)' }}>
          <Counter value={animeCompleted} label="Anime watched" color="#6C5CE7" />
          <Counter value={mangaCompleted} label="Manga read" color="#00D1FF" />
          <Counter value={gamesPlayed} label="Games played" color="#2EE59D" />
        </View>
        <Text style={{ color: '#7B8496', fontSize: 10, textAlign: 'center', marginTop: 10 }}>{totalXp.toLocaleString()} XP in total</Text>
      </View>
    </TouchableOpacity>
  )
}
