// theme/theme.ts – the visual style in one place (D7). Every component reads colours, sizes
// and spacing from here, so High contrast (C5) is a switch between two themes, not scattered ifs.

export type Theme = {
  name: 'standard' | 'highContrast';
  colors: {
    background: string;
    surface: string;
    text: string;
    /** Secondary text. Still ≥ 7:1 on surface in both themes: no light grey (Raili). */
    textSecondary: string;
    primary: string;
    onPrimary: string;
    border: string;
    placeholder: string;
    danger: string;
    dangerSurface: string;
    success: string;
    banner: string;
    onBanner: string;
    toast: string;
    onToast: string;
    toastAction: string;
  };
  /** Text sizes in dp before the phone's font scale is applied. Base 18 for Raili. */
  font: { small: number; body: number; large: number; title: number; heading: number };
  space: { xs: number; s: number; m: number; l: number; xl: number };
  radius: number;
  borderWidth: number;
  /** Minimum height/width of anything tappable. 48 dp is Android's minimum; we use more. */
  minTouch: number;
  statusBar: 'dark' | 'light';
};

const shared = {
  font: { small: 15, body: 18, large: 21, title: 24, heading: 30 },
  space: { xs: 4, s: 8, m: 16, l: 24, xl: 32 },
  radius: 10,
  minTouch: 56,
};

export const standardTheme: Theme = {
  ...shared,
  name: 'standard',
  borderWidth: 1,
  statusBar: 'dark',
  colors: {
    background: '#F6F4F0', // warm paper, calmer than pure white
    surface: '#FFFFFF',
    text: '#1A1A1A', // 17:1 on white
    textSecondary: '#454545', // 9.6:1 on white
    primary: '#1F4E79', // 8.7:1 with white text
    onPrimary: '#FFFFFF',
    border: '#7A7A7A', // 4.3:1, above the 3:1 needed for controls
    placeholder: '#E6E2DA',
    danger: '#9B1C1C',
    dangerSurface: '#FDECEC',
    success: '#1E6B34',
    banner: '#5C3D00',
    onBanner: '#FFFFFF',
    toast: '#1A1A1A',
    onToast: '#FFFFFF',
    toastAction: '#9CC9F5',
  },
};

export const highContrastTheme: Theme = {
  ...shared,
  name: 'highContrast',
  borderWidth: 3,
  statusBar: 'light',
  colors: {
    background: '#000000',
    surface: '#000000',
    text: '#FFFFFF', // 21:1
    textSecondary: '#FFFFFF',
    primary: '#FFE500', // yellow buttons with black text, 16.5:1
    onPrimary: '#000000',
    border: '#FFFFFF',
    placeholder: '#1F1F1F',
    danger: '#FF9E9E',
    dangerSurface: '#000000',
    success: '#7CFF9B',
    banner: '#FFE500',
    onBanner: '#000000',
    toast: '#FFFFFF',
    onToast: '#000000',
    toastAction: '#000000',
  },
};
