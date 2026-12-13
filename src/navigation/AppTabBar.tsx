// navigation/AppTabBar.tsx – the bottom tab bar (D1, D10). Normally the library's own bar. When the
// phone's font is so large that the words no longer fit side by side, each tab gets its own row.
import { BottomTabBar, type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { CommonActions } from '@react-navigation/native';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../hooks/useSettings';
import { LABEL_FONT_SIZE, LABEL_LINE_HEIGHT, TAB_ICON_SIZE, useTabBarLayout } from './tabBarLayout';

export function AppTabBar(props: BottomTabBarProps) {
  const t = useTheme();
  const layout = useTabBarLayout();
  const { state, descriptors, navigation, insets } = props;

  if (layout.mode === 'row') {
    return <BottomTabBar {...props} style={layout.grows ? { height: layout.height } : undefined} />;
  }

  return (
    <View
      role="tablist"
      style={{
        backgroundColor: t.colors.surface,
        borderTopColor: t.colors.border,
        borderTopWidth: t.borderWidth,
        paddingBottom: insets.bottom,
        paddingLeft: insets.left,
        paddingRight: insets.right,
      }}
    >
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const focused = index === state.index;
        const color = focused ? t.colors.primary : t.colors.textSecondary;

        const onPress = () => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) {
            navigation.dispatch({ ...CommonActions.navigate(route.name, route.params), target: state.key });
          }
        };

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            onLongPress={() => navigation.emit({ type: 'tabLongPress', target: route.key })}
            // Same roles as the library's bar: iOS does not announce "tab".
            accessibilityRole={Platform.OS === 'ios' ? 'button' : 'tab'}
            accessibilityLabel={options.tabBarAccessibilityLabel ?? route.name}
            accessibilityState={{ selected: focused }}
            style={[styles.row, { minHeight: layout.rowHeight, paddingHorizontal: t.space.m, gap: t.space.s }]}
          >
            {options.tabBarIcon?.({ focused, color, size: TAB_ICON_SIZE })}
            <Text style={[styles.label, { color }]}>{route.name}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  label: { flexShrink: 1, fontSize: LABEL_FONT_SIZE, lineHeight: LABEL_LINE_HEIGHT, fontWeight: '700' },
});
