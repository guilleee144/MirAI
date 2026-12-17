// src/features/home/components/MoodPicker.tsx
import { ScrollView, Text, TouchableOpacity, View } from 'react-native'
import { MOODS, type Mood } from '../moods'

interface MoodPickerProps {
  value: Mood | null
  onChange: (mood: Mood | null) => void
}

export function MoodPicker({ value, onChange }: MoodPickerProps) {
  return (
    <View style={{ marginTop: 24 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingHorizontal: 20, marginBottom: 12 }}>
        <Text style={{ color: '#B8C1D1', fontSize: 13 }}>How are you feeling?</Text>
        <Text style={{ color: '#7B8496', fontSize: 11 }}>{value ? 'Picks tuned to your mood' : 'Tap to tune your picks'}</Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
        {MOODS.map((mood) => {
          const selected = value === mood.id
          return (
            <TouchableOpacity key={mood.id} activeOpacity={0.8} onPress={() => onChange(selected ? null : mood.id)}>
              <View
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 100,
                  backgroundColor: selected ? `${mood.color}26` : 'rgba(255,255,255,0.05)',
                  borderWidth: 1,
                  borderColor: selected ? mood.color : 'rgba(255,255,255,0.08)',
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: mood.color }} />
                <Text style={{ color: selected ? '#fff' : '#B8C1D1', fontSize: 13, fontWeight: selected ? '600' : '400' }}>{mood.label}</Text>
              </View>
            </TouchableOpacity>
          )
        })}
      </ScrollView>
    </View>
  )
}
