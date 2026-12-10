// components/Common.tsx – small building blocks shared by the screens.
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { DATA_SOURCE } from '../api/museum';
import { useTheme } from '../hooks/useSettings';

/** Big screen title (hierarchy) – marked as a header for the screen reader. */
export function ScreenTitle({ children, subtitle }: { children: string; subtitle?: string }) {
  const t = useTheme();
  return (
    <View style={{ marginBottom: t.space.m }}>
      <Text accessibilityRole="header" style={{ color: t.colors.text, fontSize: t.font.heading, fontWeight: '800' }}>
        {children}
      </Text>
      {subtitle ? (
        <Text style={{ color: t.colors.textSecondary, fontSize: t.font.body, marginTop: t.space.xs }}>{subtitle}</Text>
      ) : null}
    </View>
  );
}

/** Where the data comes from (C8). */
export function DataSourceNote() {
  const t = useTheme();
  return (
    <Text
      style={{ color: t.colors.textSecondary, fontSize: t.font.small, textAlign: 'center', paddingVertical: t.space.m }}
    >
      Data: {DATA_SOURCE}
    </Text>
  );
}

/** Shown while the phone has no connection (Mikko on the bus). */
export function OfflineBanner({ message }: { message: string }) {
  const t = useTheme();
  return (
    <View
      accessibilityLiveRegion="polite"
      accessible
      accessibilityLabel={`No connection. ${message}`}
      style={[styles.banner, { backgroundColor: t.colors.banner, borderRadius: t.radius, padding: t.space.m, marginBottom: t.space.m }]}
    >
      <Ionicons name="cloud-offline" size={24} color={t.colors.onBanner} />
      <Text style={{ color: t.colors.onBanner, fontSize: t.font.body, flex: 1, fontWeight: '600' }}>
        No connection. {message}
      </Text>
    </View>
  );
}

/** "Back" with an arrow AND a word (no mystery-meat navigation, D1). */
export function BackButton({ onPress, label = 'Back' }: { onPress: () => void; label?: string }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      style={({ pressed }) => [
        styles.back,
        { minHeight: t.minTouch, paddingRight: t.space.m, opacity: pressed ? 0.6 : 1 },
      ]}
    >
      <Ionicons name="chevron-back" size={28} color={t.colors.primary} />
      <Text style={{ color: t.colors.primary, fontSize: t.font.large, fontWeight: '700' }}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  back: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start' },
});
