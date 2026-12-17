// src/app/navigation/AppTabs.tsx
// Replaces app/(app)/_layout.tsx (expo-router Tabs).
import { Platform } from 'react-native'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import type { AppTabParamList } from './types'
import { TabBarIcon } from '@/components/ui/TabBarIcon'
import { useAvatarUrl } from '@/features/profile/useAvatarUrl'
import { HomeScreen } from '@/features/home/screens/HomeScreen'
import { ChatScreen } from '@/features/chat/screens/ChatScreen'
import { DiscoverScreen } from '@/features/discover/screens/DiscoverScreen'
import { LibraryScreen } from '@/features/library/screens/LibraryScreen'
import { ProfileScreen } from '@/features/profile/screens/ProfileScreen'

const Tab = createBottomTabNavigator<AppTabParamList>()

/** Profile tab: the user's photo when there is one, a silhouette otherwise. */
function ProfileTabIcon({ focused }: { focused: boolean }) {
  const { data: avatarUrl } = useAvatarUrl()
  return <TabBarIcon icon="user" label="Profile" focused={focused} avatarUrl={avatarUrl} showAvatar />
}

export function AppTabs() {
  // Android edge-to-edge: the system nav bar (3 buttons or gesture pill) draws over the app,
  // so the tab bar must grow by the bottom inset instead of using a fixed height.
  const insets = useSafeAreaInsets()
  const bottomPadding = Math.max(insets.bottom, Platform.OS === 'ios' ? 24 : 8)

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#141826',
          borderTopColor: 'rgba(255,255,255,0.06)',
          borderTopWidth: 1,
          height: 58 + bottomPadding,
          paddingBottom: bottomPadding,
          paddingTop: 8,
        },
        tabBarShowLabel: false,
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarIcon: ({ focused }) => <TabBarIcon icon="home" label="Home" focused={focused} /> }}
      />
      <Tab.Screen
        name="Chat"
        component={ChatScreen}
        options={{ tabBarIcon: ({ focused }) => <TabBarIcon icon="chat" label="Chat" focused={focused} /> }}
      />
      <Tab.Screen
        name="Discover"
        component={DiscoverScreen}
        options={{ tabBarIcon: ({ focused }) => <TabBarIcon icon="search" label="Discover" focused={focused} /> }}
      />
      <Tab.Screen
        name="Library"
        component={LibraryScreen}
        options={{ tabBarIcon: ({ focused }) => <TabBarIcon icon="book" label="Library" focused={focused} /> }}
      />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarIcon: ({ focused }) => <ProfileTabIcon focused={focused} /> }} />
    </Tab.Navigator>
  )
}
