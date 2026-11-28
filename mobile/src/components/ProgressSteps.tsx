import { View } from 'react-native'

export function ProgressSteps({ total, atual }: { total: number; atual: number }) {
  return (
    <View className="flex-row gap-1.5" accessibilityRole="progressbar" accessibilityValue={{ now: atual, min: 0, max: total }}>
      {Array.from({ length: total }, (_, i) => (
        <View key={i} className="h-1 flex-1 rounded-full overflow-hidden bg-surface-muted">
          <View className="h-full bg-primary rounded-full" style={{ width: i < atual ? '100%' : '0%' }} />
        </View>
      ))}
    </View>
  )
}
