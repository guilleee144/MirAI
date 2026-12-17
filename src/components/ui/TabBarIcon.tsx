// src/components/ui/TabBarIcon.tsx
import { Image, Text, View } from 'react-native'
import { Icon, type IconName } from './Icon'

const ACTIVE = '#6C5CE7'
const INACTIVE = '#7B8496'

interface TabBarIconProps {
  icon: IconName
  label: string
  focused: boolean
  /** When set, a small round photo replaces the icon (the Profile tab). */
  avatarUrl?: string | null
  showAvatar?: boolean
}

export function TabBarIcon({ icon, label, focused, avatarUrl, showAvatar = false }: TabBarIconProps) {
  const color = focused ? ACTIVE : INACTIVE

  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', width: 64, height: 50, gap: 3 }}>
      <View
        style={{
          width: 48,
          height: 28,
          borderRadius: 14,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: focused ? 'rgba(108,92,231,0.16)' : 'transparent',
        }}
      >
        {showAvatar && avatarUrl ? (
          <Image
            source={{ uri: avatarUrl }}
            style={{
              width: 24,
              height: 24,
              borderRadius: 12,
              borderWidth: 1.5,
              borderColor: focused ? ACTIVE : 'rgba(255,255,255,0.18)',
              backgroundColor: '#1B2133',
            }}
          />
        ) : (
          <Icon name={icon} size={22} color={color} filled={false} />
        )}
      </View>
      <Text style={{ fontSize: 11, color, fontWeight: focused ? '600' : '400' }}>{label}</Text>
    </View>
  )
}
