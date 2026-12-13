// P1: the tab labels were cut off at the largest iPhone font size (docs/break-it.md, B10).
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Toast } from '../../components/Toast';
import { highContrastTheme, standardTheme, type Theme } from '../../theme/theme';
import { AppTabBar } from '../AppTabBar';
import { LABEL_FONT_SIZE, LABEL_LINE_HEIGHT, tabBarLayout } from '../tabBarLayout';

let mockTheme: Theme;
let mockFontScale = 1;
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => ({ width: 466, height: 678, scale: 3, fontScale: mockFontScale }),
}));
jest.mock('../../hooks/useSettings', () => ({ useTheme: () => mockTheme }));

/** iOS text sizes as React Native reports them: default, the largest ordinary one, and the five accessibility sizes. */
const NORMAL = 1;
const SCALES = [1.118, 1.235, 1.353, 1.786, 2.143, 2.643, 3.143, 3.571];
const MAXIMUM = 3.571;
const PHONE = { width: 466, height: 678, insets: { left: 0, right: 84, top: 0, bottom: 34 } }; // Ammar's iPhone
const PHONES = [PHONE, { width: 375, height: 667, insets: { left: 0, right: 0, top: 20, bottom: 0 } }, { width: 402, height: 874, insets: { left: 0, right: 0, top: 59, bottom: 34 } }];

describe('tabBarLayout', () => {
  it('keeps the library height at the normal and smaller font sizes', () => {
    for (const phone of PHONES.filter((p) => p.insets.bottom > 0)) {
      for (const fontScale of [0.823, NORMAL]) {
        const l = tabBarLayout({ ...phone, fontScale });
        expect(l).toMatchObject({ mode: 'row', grows: false, height: 49 + phone.insets.bottom });
      }
    }
  });

  it('is tall enough at the normal size on phones without a safe area at the bottom', () => {
    const homeButton = { width: 375, height: 667, insets: { left: 0, right: 0, bottom: 0 } };
    // 3 border + 28 icon box + 10 padding + 18 label
    expect(tabBarLayout({ ...homeButton, fontScale: NORMAL })).toMatchObject({ mode: 'row', height: 59 });
  });

  it('always gives every label its full line height', () => {
    for (const phone of PHONES) {
      for (const fontScale of SCALES) {
        const l = tabBarLayout({ ...phone, fontScale });
        const line = LABEL_LINE_HEIGHT * fontScale;
        if (l.mode === 'stacked') {
          expect(l.rowHeight).toBeGreaterThanOrEqual(line);
          expect(l.height).toBeGreaterThanOrEqual(3 * line + phone.insets.bottom);
        } else {
          expect(l.height - phone.insets.bottom).toBeGreaterThanOrEqual(3 + 28 + 10 + line);
        }
      }
    }
  });

  it('stacks the tabs at the maximum size and never goes back to a row as text grows', () => {
    for (const phone of PHONES) {
      const modes = SCALES.map((fontScale) => tabBarLayout({ ...phone, fontScale }).mode);
      expect(modes[modes.length - 1]).toBe('stacked');
      expect(modes.lastIndexOf('row')).toBeLessThan(modes.indexOf('stacked'));
    }
  });
});

describe('AppTabBar and Toast', () => {
  const Tab = createBottomTabNavigator();
  const page = (name: string) => function Page() { return <Text>{`${name} page`}</Text>; };
  const SearchPage = page('Search');
  const SavedPage = page('Saved');
  const SettingsPage = page('Settings');

  function setPhone(fontScale: number) {
    mockFontScale = fontScale;
  }

  const metrics = { frame: { x: 0, y: 0, width: PHONE.width, height: PHONE.height }, insets: PHONE.insets };
  const renderTabs = () =>
    render(
      <SafeAreaProvider initialMetrics={metrics}>
        <NavigationContainer>
          <Tab.Navigator tabBar={(p) => <AppTabBar {...p} />} screenOptions={{ headerShown: false, tabBarAllowFontScaling: true }}>
            <Tab.Screen name="Search" component={SearchPage} options={{ tabBarAccessibilityLabel: 'Search' }} />
            <Tab.Screen name="Saved" component={SavedPage} options={{ tabBarAccessibilityLabel: 'Saved works' }} />
            <Tab.Screen name="Settings" component={SettingsPage} options={{ tabBarAccessibilityLabel: 'Settings' }} />
          </Tab.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>,
    );

  describe.each([['standard', standardTheme], ['High contrast', highContrastTheme]] as const)('%s', (_name, theme) => {
    beforeEach(() => {
      mockTheme = theme;
    });

    it.each([NORMAL, 1.353, MAXIMUM])('shows every label and switches tabs at font scale %s', async (fontScale) => {
      setPhone(fontScale);
      await renderTabs();
      for (const label of ['Search', 'Saved', 'Settings']) {
        const text = screen.getByText(label);
        expect(text.props.allowFontScaling).not.toBe(false); // Dynamic Type stays on
        expect(text.props.maxFontSizeMultiplier).toBeUndefined();
      }
      await fireEvent.press(screen.getByLabelText('Saved works'));
      expect(screen.getByText('Saved page')).toBeTruthy();
      expect(screen.getByLabelText('Saved works')).toBeSelected();
      expect(screen.getByLabelText('Search')).not.toBeSelected();
    });

    it('uses theme colours and no line limit in the stacked bar', async () => {
      setPhone(MAXIMUM);
      await renderTabs();
      const active = screen.getByText('Search');
      const other = screen.getByText('Settings');
      expect(StyleSheet.flatten(active.props.style)).toMatchObject({ color: theme.colors.primary, fontSize: LABEL_FONT_SIZE });
      expect(StyleSheet.flatten(other.props.style)).toMatchObject({ color: theme.colors.textSecondary });
      expect(active.props.numberOfLines).toBeUndefined();
    });

    it.each([NORMAL, MAXIMUM])('keeps Undo above the tab bar at font scale %s', async (fontScale) => {
      setPhone(fontScale);
      await render(
        <SafeAreaProvider initialMetrics={metrics}>
          <Toast message="Removed “Cat and Butterfly” from saved works" actionLabel="Undo" onAction={() => {}} />
        </SafeAreaProvider>,
      );
      expect(screen.getByLabelText('Undo')).toBeTruthy();
      const { height } = tabBarLayout({ ...PHONE, fontScale });
      const bottoms: number[] = [];
      const walk = (n: any) => {
        if (!n || typeof n === 'string') return;
        const b = StyleSheet.flatten(n.props?.style)?.bottom;
        if (typeof b === 'number') bottoms.push(b);
        (n.children ?? []).forEach(walk);
      };
      const tree = screen.toJSON();
      (Array.isArray(tree) ? tree : [tree]).forEach(walk);
      expect(Math.max(...bottoms)).toBe(height + 23);
    });
  });
});
