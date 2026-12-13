// navigation/tabBarLayout.ts – how the bottom tab bar makes room for the phone's font size (D1, D10).
// The navigation library gives the bar a fixed height, which cut off the labels at large sizes.
// Pure calculation, shared by the tab bar and the toast that sits above it.
import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets, type EdgeInsets } from 'react-native-safe-area-context';
import { standardTheme } from '../theme/theme';
import type { TabParamList } from './types';

const TAB_NAMES: (keyof TabParamList)[] = ['Search', 'Saved', 'Settings'];
const LONGEST_LABEL = Math.max(...TAB_NAMES.map((n) => n.length));

/** Same size in both themes, before the phone's font scale. */
export const LABEL_FONT_SIZE = standardTheme.font.small;
export const LABEL_LINE_HEIGHT = Math.ceil(LABEL_FONT_SIZE * 1.2);
export const TAB_ICON_SIZE = 26;

/** The library's own bar height and the padding around one tab. */
const DEFAULT_BAR_HEIGHT = 49;
const TAB_PADDING = 10;
/** Around a label that stands under its icon: thickest top border (High contrast), icon box, padding. */
const AROUND_LABEL = 3 + 28 + TAB_PADDING;
/** Average width of a bold letter relative to the font size ("Settings" measures 0.51 on an iPhone). */
const LETTER_WIDTH = 0.52;
/** Line height of a label that stands beside its icon (landscape, tablets), set by the library. */
const BESIDE_LINE_HEIGHT = 24;
const BESIDE_ICON_SPACE = TAB_ICON_SIZE + 17;
const MIN_ROW_HEIGHT = 48;
const ROW_PADDING = 4;

export type TabBarLayout = {
  /** row: three tabs side by side. stacked: one full-width row per tab. */
  mode: 'row' | 'stacked';
  /** Total height, including the safe area at the bottom */
  height: number;
  /** Height of one tab in stacked mode */
  rowHeight: number;
  /** False when the library's own height is enough (normal font size): it is then left alone. */
  grows: boolean;
};

type Input = {
  width: number;
  height: number;
  fontScale: number;
  insets: Pick<EdgeInsets, 'left' | 'right' | 'bottom'>;
};

export function tabBarLayout({ width, height, fontScale, insets }: Input): TabBarLayout {
  const scale = Math.max(1, fontScale);
  const beside = width > height || width >= 768;
  const tabWidth = (width - 2 * Math.max(insets.left, insets.right)) / TAB_NAMES.length;
  const labelWidth = LONGEST_LABEL * LABEL_FONT_SIZE * LETTER_WIDTH * scale;
  const fits = labelWidth + TAB_PADDING + (beside ? BESIDE_ICON_SPACE : 0) <= tabWidth;

  const rowHeight = Math.max(MIN_ROW_HEIGHT, Math.ceil(LABEL_LINE_HEIGHT * scale) + ROW_PADDING);
  if (scale > 1 && !fits) {
    return { mode: 'stacked', height: rowHeight * TAB_NAMES.length + insets.bottom, rowHeight, grows: true };
  }

  const needed = beside
    ? Math.ceil(BESIDE_LINE_HEIGHT * scale) + TAB_PADDING
    : AROUND_LABEL + Math.ceil(LABEL_LINE_HEIGHT * scale);
  // At the normal size the label may reach a few points into the safe area, as in the library's layout.
  // Without a safe area (phones with a home button) the bar must be a little taller.
  const grows = scale > 1 || needed > DEFAULT_BAR_HEIGHT + insets.bottom;
  const content = grows ? Math.max(DEFAULT_BAR_HEIGHT, needed) : DEFAULT_BAR_HEIGHT;
  return { mode: 'row', height: content + insets.bottom, rowHeight, grows };
}

export function useTabBarLayout(): TabBarLayout {
  const { width, height, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  return tabBarLayout({ width, height, fontScale, insets });
}
