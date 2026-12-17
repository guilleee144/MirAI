// src/components/ui/Icon.tsx
// Small line-icon set drawn with react-native-svg (24x24 grid, Lucide-style paths):
// no extra native dependency and the colour follows the theme.
import Svg, { Circle, Path } from 'react-native-svg'

export type IconName = 'home' | 'chat' | 'search' | 'book' | 'user' | 'heart'

interface IconProps {
  name: IconName
  size?: number
  color: string
  /** Fills the shape with the colour (e.g. an active heart). */
  filled?: boolean
  strokeWidth?: number
}

export function Icon({ name, size = 24, color, filled = false, strokeWidth = 1.8 }: IconProps) {
  const fill = filled ? color : 'none'
  const common = { stroke: color, strokeWidth, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' }

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'home' && (
        <>
          <Path {...common} fill={fill} d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <Path {...common} stroke={filled ? '#141826' : color} d="M9 22V12h6v10" />
        </>
      )}
      {name === 'chat' && <Path {...common} fill={fill} d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />}
      {name === 'search' && (
        <>
          <Circle {...common} cx={11} cy={11} r={8} />
          <Path {...common} d="m21 21-4.3-4.3" />
        </>
      )}
      {name === 'book' && (
        <>
          <Path {...common} fill={fill} d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
          <Path {...common} fill={fill} d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
        </>
      )}
      {name === 'user' && (
        <>
          <Path {...common} d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
          <Circle {...common} fill={fill} cx={12} cy={7} r={4} />
        </>
      )}
      {name === 'heart' && (
        <Path
          {...common}
          fill={fill}
          d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
        />
      )}
    </Svg>
  )
}
