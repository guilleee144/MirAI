// src/features/home/screens/HomeScreen.tsx
// The Home is assembled from small sections; each one lives in ../components and gets
// its data from ../hooks. Everything here is real data from the user's library.
import { useCallback, useMemo, useState } from 'react'
import { Image, RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native'
import LinearGradient from 'react-native-linear-gradient'
import { useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/providers/AuthProvider'
import { Icon } from '@/components/ui/Icon'
import { useRefetchOnFocus } from '@/hooks/useRefetchOnFocus'
import { syncConnections } from '@/features/connections/services/syncConnections'
import { favoritesKey, useFavorites } from '@/features/library/hooks/useFavorite'
import { computeXp, getGameHours, getLevelInfo, getRank } from '@/features/profile/profileStats'
import { buildActivity, buildContinue } from '../homeStats'
import { findMood } from '../moods'
import { homeKeys, useHomeLibrary, useHomeProfile, useSetMood } from '../hooks/useHomeData'
import { useHomeNavigation } from '../hooks/useHomeNavigation'
import { useRecommendations } from '../hooks/useRecommendations'
import { ActivityList } from '../components/ActivityList'
import { ContinueRow } from '../components/ContinueRow'
import { MoodPicker } from '../components/MoodPicker'
import { RecommendationRow } from '../components/RecommendationRow'
import { StatsCard } from '../components/StatsCard'

const EXPLORE_SHORTCUTS = [
  { label: 'Anime', emoji: '▶', color: '#6C5CE7', background: 'rgba(108,92,231,0.15)' },
  { label: 'Manga', emoji: '📖', color: '#00D1FF', background: 'rgba(0,209,255,0.1)' },
  { label: 'Games', emoji: '🎮', color: '#2EE59D', background: 'rgba(46,229,157,0.1)' },
]

function getGreeting(date: Date): string {
  const hour = date.getHours()
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
}

export function HomeScreen() {
  const { user } = useAuth()
  const navigation = useHomeNavigation()
  const queryClient = useQueryClient()
  const [isRefreshing, setIsRefreshing] = useState(false)

  const { data: profile, refetch: refetchProfile } = useHomeProfile()
  const { data: items, refetch: refetchLibrary } = useHomeLibrary()
  const { data: favorites } = useFavorites()
  const setMood = useSetMood()

  const mood = findMood(profile?.mood)

  // Tabs stay mounted: pick up changes made elsewhere (library, favorites, edit profile).
  const refetchAll = useCallback(() => {
    refetchProfile()
    refetchLibrary()
  }, [refetchProfile, refetchLibrary])
  useRefetchOnFocus(refetchAll)

  const handleRefresh = useCallback(async () => {
    if (!user) return
    setIsRefreshing(true)
    try {
      await syncConnections(user.id).catch(() => undefined)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: homeKeys.all }),
        queryClient.invalidateQueries({ queryKey: favoritesKey(user.id) }),
      ])
    } finally {
      setIsRefreshing(false)
    }
  }, [user, queryClient])

  const stats = useMemo(() => {
    if (!items) return null
    const xp = computeXp(items)
    const level = getLevelInfo(xp.total)
    return {
      xp,
      level,
      rank: getRank(level.level),
      gamesPlayed: items.filter((item) => item.content_type === 'game' && getGameHours(item) > 0).length,
    }
  }, [items])

  const continueEntries = useMemo(() => (items ? buildContinue(items) : []), [items])
  const activity = useMemo(() => (items ? buildActivity(items, favorites ?? []) : []), [items, favorites])

  const { recommendations, isLoading: isLoadingRecommendations } = useRecommendations({
    items,
    favorites,
    mood,
    onboardingGenres: profile?.onboardingGenres,
  })

  const name = profile?.displayName ?? profile?.username ?? user?.user_metadata?.['username'] ?? 'there'
  const greeting = getGreeting(new Date())

  return (
    <View style={{ flex: 1, backgroundColor: '#0B0F17' }}>
      <LinearGradient colors={['rgba(108,92,231,0.15)', 'transparent']} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 300 }} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor="#6C5CE7" colors={['#6C5CE7']} progressBackgroundColor="#141826" />}
      >
        {/* Header */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 8 }}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={{ color: '#7B8496', fontSize: 13 }} numberOfLines={1}>
              {greeting}, {name}
            </Text>
            <Text style={{ color: '#fff', fontSize: 22, fontWeight: '700', marginTop: 2 }}>MirAI</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('Profile')} activeOpacity={0.8}>
            {profile?.avatarUrl ? (
              <Image source={{ uri: profile.avatarUrl }} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#1B2133' }} />
            ) : (
              <LinearGradient colors={['#6C5CE7', '#00D1FF']} style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: '#fff', fontSize: 14, fontWeight: '700' }}>{String(name).charAt(0).toUpperCase()}</Text>
              </LinearGradient>
            )}
          </TouchableOpacity>
        </View>

        {/* Companion */}
        <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
          <TouchableOpacity onPress={() => navigation.navigate('Chat')} activeOpacity={0.9}>
            <LinearGradient
              colors={['rgba(108,92,231,0.7)', 'rgba(0,209,255,0.3)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ borderRadius: 20, padding: 20, borderWidth: 1, borderColor: 'rgba(108,92,231,0.4)' }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: '#fff', fontSize: 18, fontWeight: '700', marginBottom: 8 }}>MirAI</Text>
                  <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 14, lineHeight: 20, marginBottom: 16 }}>
                    {mood ? `Feeling ${mood.label.toLowerCase()}? Tell me more and I'll find something that fits.` : "Tell me how you feel and I'll find something for you."}
                  </Text>
                  <View style={{ backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 10, paddingHorizontal: 16, paddingVertical: 10, alignSelf: 'flex-start' }}>
                    <Text style={{ color: '#fff', fontSize: 13, fontWeight: '600' }}>Let's chat</Text>
                  </View>
                </View>
                <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.08)', marginLeft: 16, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="chat" size={34} color="#fff" />
                </View>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <MoodPicker value={profile?.mood ?? null} onChange={(next) => setMood.mutate(next)} />

        {stats && (
          <StatsCard
            level={stats.level}
            rank={stats.rank}
            totalXp={stats.xp.total}
            animeCompleted={stats.xp.anime.completed}
            mangaCompleted={stats.xp.manga.completed}
            gamesPlayed={stats.gamesPlayed}
            onPress={() => navigation.navigate('Profile')}
          />
        )}

        <ContinueRow entries={continueEntries} />

        <RecommendationRow recommendations={recommendations} isLoading={isLoadingRecommendations} mood={mood} />

        {/* Explore */}
        <View style={{ paddingHorizontal: 20, marginTop: 28 }}>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {EXPLORE_SHORTCUTS.map((shortcut) => (
              <TouchableOpacity key={shortcut.label} style={{ flex: 1 }} activeOpacity={0.8} onPress={() => navigation.navigate('Discover')}>
                <View
                  style={{
                    backgroundColor: shortcut.background,
                    borderRadius: 14,
                    paddingVertical: 16,
                    alignItems: 'center',
                    gap: 6,
                    borderWidth: 1,
                    borderColor: 'rgba(255,255,255,0.06)',
                  }}
                >
                  <Text style={{ fontSize: 20 }}>{shortcut.emoji}</Text>
                  <Text style={{ color: shortcut.color, fontSize: 13, fontWeight: '600' }}>{shortcut.label}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <ActivityList entries={activity} />
      </ScrollView>
    </View>
  )
}
