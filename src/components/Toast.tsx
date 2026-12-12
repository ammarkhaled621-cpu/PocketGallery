// components/Toast.tsx – the success / Undo bar shown above the tab bar (C4, D6).
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../hooks/useSettings';

type Props = { message: string; actionLabel?: string; onAction?: () => void };

/** Space kept free for the bottom tab bar, so the toast never covers it. The tab labels grow with
 *  the phone's font size, so the space grows too (Raili uses the largest font). */
const tabBarAllowance = (fontScale: number) => 56 + Math.ceil(16 * Math.max(1, fontScale));

export function Toast({ message, actionLabel, onAction }: Props) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrap, { bottom: insets.bottom + tabBarAllowance(fontScale), paddingHorizontal: t.space.m }]}
    >
      <View
        accessibilityLiveRegion="polite"
        style={[
          styles.bar,
          {
            backgroundColor: t.colors.toast,
            borderRadius: t.radius,
            padding: t.space.m,
            borderWidth: t.name === 'highContrast' ? 3 : 0,
            borderColor: t.colors.border,
          },
        ]}
      >
        <Text style={[styles.message, { color: t.colors.onToast, fontSize: t.font.body }]}>{message}</Text>
        {actionLabel && onAction ? (
          <Pressable
            onPress={onAction}
            accessibilityRole="button"
            accessibilityLabel={actionLabel}
            hitSlop={8}
            style={[styles.action, { minHeight: t.minTouch, minWidth: t.minTouch, paddingHorizontal: t.space.m }]}
          >
            <Text style={{ color: t.colors.toastAction, fontSize: t.font.large, fontWeight: '800' }}>
              {actionLabel.toUpperCase()}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0 },
  bar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  message: { flexGrow: 1, flexShrink: 1, flexBasis: 180 },
  action: { alignItems: 'center', justifyContent: 'center' },
});
