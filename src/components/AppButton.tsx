// components/AppButton.tsx – the one button style of the app (D6, D7, C7).
// Always a word, optionally with an icon; at least theme.minTouch high; grows with the font.
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../hooks/useSettings';

type Props = {
  label: string;
  onPress: () => void;
  /** onDark: white button for the black Comfort view */
  variant?: 'primary' | 'secondary' | 'danger' | 'onDark';
  icon?: keyof typeof Ionicons.glyphMap;
  busy?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
};

export function AppButton({
  label,
  onPress,
  variant = 'primary',
  icon,
  busy = false,
  disabled = false,
  accessibilityLabel,
  accessibilityHint,
  style,
}: Props) {
  const t = useTheme();
  const filled = variant === 'primary' || variant === 'onDark';
  const fill = variant === 'onDark' ? '#FFFFFF' : t.colors.primary;
  const fg =
    variant === 'onDark' ? '#000000'
    : filled ? t.colors.onPrimary
    : variant === 'danger' ? t.colors.danger
    : t.colors.primary;
  const inactive = disabled || busy;

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy }}
      hitSlop={4}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: t.minTouch,
          borderRadius: t.radius,
          paddingHorizontal: t.space.m,
          paddingVertical: t.space.s,
          backgroundColor: filled ? fill : t.colors.surface,
          borderColor: filled ? fill : fg,
          borderWidth: Math.max(2, t.borderWidth),
          opacity: inactive ? 0.6 : pressed ? 0.75 : 1,
        },
        style,
      ]}
    >
      <View style={styles.row}>
        {busy ? (
          <ActivityIndicator color={fg} />
        ) : icon ? (
          <Ionicons name={icon} size={24} color={fg} accessibilityElementsHidden importantForAccessibility="no" />
        ) : null}
        <Text style={[styles.label, { color: fg, fontSize: t.font.large }]}>{label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 10 },
  label: { fontWeight: '700', textAlign: 'center', flexShrink: 1 },
});
