// components/Toast.tsx – the success / Undo bar shown above the tab bar (C4, D6).
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../hooks/useSettings';
import { useTabBarLayout } from '../navigation/tabBarLayout';

type Props = { message: string; actionLabel?: string; onAction?: () => void };

/** Gap between the toast and the tab bar, whose height follows the phone's font size. */
const GAP_ABOVE_TABS = 23;

export function Toast({ message, actionLabel, onAction }: Props) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const tabBar = useTabBarLayout();
  const stacked = tabBar.mode === 'stacked';
  const bottom = tabBar.height + GAP_ABOVE_TABS;
  const text = <Text style={{ color: t.colors.onToast, fontSize: t.font.body }}>{message}</Text>;

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrap, { bottom, paddingHorizontal: t.space.m }]}
    >
      <View
        accessibilityLiveRegion="polite"
        style={[
          styles.bar,
          // Very large text: the message scrolls if needed, so Undo is always on the screen.
          stacked && [styles.barStacked, { maxHeight: height - bottom - insets.top - t.space.s }],
          {
            backgroundColor: t.colors.toast,
            borderRadius: t.radius,
            padding: t.space.m,
            borderWidth: t.name === 'highContrast' ? 3 : 0,
            borderColor: t.colors.border,
          },
        ]}
      >
        {stacked ? <ScrollView style={styles.messageStacked}>{text}</ScrollView> : <View style={styles.message}>{text}</View>}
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
  barStacked: { flexDirection: 'column', flexWrap: 'nowrap', alignItems: 'stretch' },
  messageStacked: { flexGrow: 0, flexShrink: 1 },
  message: { flexGrow: 1, flexShrink: 1, flexBasis: 180 },
  action: { alignItems: 'center', justifyContent: 'center' },
});
