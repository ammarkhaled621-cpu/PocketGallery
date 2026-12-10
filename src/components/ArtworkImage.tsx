// components/ArtworkImage.tsx – one artwork picture with all its states (C4, C7, E2).
//   no picture → calm placeholder with words
//   deferred (Data saver) → "Tap to load picture" until the user asks (unless it is already cached)
//   loading → spinner, error → "Try again"
import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../hooks/useSettings';

type Props = {
  uri: string | null;
  /** width / height; a square is used when unknown */
  aspectRatio: number | null;
  /** What the screen reader says for the picture (D10: the API has no alt text) */
  label: string;
  /** Data saver: wait for a tap before downloading */
  deferred?: boolean;
  /** Limit the height of tall pictures in lists */
  maxHeight?: number;
  contentFit?: 'cover' | 'contain';
};

type LoadState = 'loading' | 'loaded' | 'error';

export function ArtworkImage({ uri, aspectRatio, label, deferred = false, maxHeight, contentFit = 'contain' }: Props) {
  const t = useTheme();
  const [tapped, setTapped] = useState(false);
  /** The uri that expo-image already has on disk (costs no data to show). */
  const [cachedUri, setCachedUri] = useState<string | null>(null);
  const [state, setState] = useState<LoadState>('loading');
  const [attempt, setAttempt] = useState(0);

  // Data saver: a picture already on the phone costs no data, so it is shown without a tap.
  useEffect(() => {
    if (!deferred || !uri || uri.startsWith('file:')) return;
    let alive = true;
    Image.getCachePathAsync(uri)
      .then((path) => {
        if (alive && path) setCachedUri(uri);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [deferred, uri]);

  const onPhone = !!uri && (uri.startsWith('file:') || cachedUri === uri);
  const show = !deferred || tapped || onPhone;

  const ratio = aspectRatio && aspectRatio > 0 ? aspectRatio : 1;
  const frame = [
    styles.frame,
    { aspectRatio: ratio, maxHeight, backgroundColor: t.colors.placeholder, borderRadius: t.radius },
  ];
  const textStyle = { color: t.colors.text, fontSize: t.font.body };

  if (!uri) {
    return (
      <View style={[frame, styles.center, { aspectRatio: 3 / 2 }]} accessible accessibilityLabel={`No picture available. ${label}`}>
        <Text style={[textStyle, styles.centerText]}>No picture available</Text>
      </View>
    );
  }

  if (!show) {
    return (
      <Pressable
        onPress={() => setTapped(true)}
        accessibilityRole="button"
        accessibilityLabel={`Load picture. ${label}`}
        accessibilityHint="Data saver is on. Downloads this one picture."
        style={[frame, styles.center, { aspectRatio: 3 / 2, borderWidth: 2, borderStyle: 'dashed', borderColor: t.colors.border }]}
      >
        <Text style={[{ color: t.colors.textSecondary, fontSize: t.font.small }, styles.centerText]}>
          Data saver: picture not loaded
        </Text>
        <Text style={[textStyle, styles.centerText, { fontWeight: '700', marginTop: t.space.xs }]}>Tap to load picture</Text>
      </Pressable>
    );
  }

  return (
    <View style={frame} accessible accessibilityRole="image" accessibilityLabel={label}>
      <Image
        key={attempt}
        source={{ uri }}
        style={StyleSheet.absoluteFill}
        contentFit={contentFit}
        cachePolicy="memory-disk"
        transition={150}
        onLoad={() => setState('loaded')}
        onError={() => setState('error')}
      />
      {state === 'loading' && (
        <View style={[StyleSheet.absoluteFill, styles.center]} pointerEvents="none">
          <ActivityIndicator size="large" color={t.colors.text} accessibilityLabel="Loading picture" />
        </View>
      )}
      {state === 'error' && (
        <Pressable
          onPress={() => {
            setState('loading');
            setAttempt((a) => a + 1);
          }}
          accessibilityRole="button"
          accessibilityLabel={`Picture could not be loaded. Try again. ${label}`}
          style={[StyleSheet.absoluteFill, styles.center, { padding: t.space.m }]}
        >
          <Text style={[textStyle, styles.centerText]}>Picture could not be loaded.</Text>
          <Text style={[textStyle, styles.centerText, { fontWeight: '700', marginTop: t.space.xs }]}>Tap to try again</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { width: '100%', overflow: 'hidden' },
  center: { alignItems: 'center', justifyContent: 'center', padding: 12 },
  centerText: { textAlign: 'center' },
});
