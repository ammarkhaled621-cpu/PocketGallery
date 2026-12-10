// components/ArtworkCard.tsx – one search result (D3): picture, title, artist, in the same order every time.
// The whole card is one button for the screen reader; in Data saver mode it offers a "Load picture" action.
import { memo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { ArtworkSummary } from '../api/types';
import { useTheme } from '../hooks/useSettings';
import { ArtworkImage } from './ArtworkImage';
import { artistText, pictureLabel } from './labels';

type Props = {
  artwork: ArtworkSummary;
  dataSaver: boolean;
  onOpen: (artwork: ArtworkSummary) => void;
};

function ArtworkCardInner({ artwork, dataSaver, onOpen }: Props) {
  const t = useTheme();
  const [loadRequested, setLoadRequested] = useState(false);
  const deferred = dataSaver && !loadRequested;
  const artist = artistText(artwork.creator);

  return (
    <Pressable
      onPress={() => onOpen(artwork)}
      accessibilityRole="button"
      accessibilityLabel={`${artwork.title}, ${artist}`}
      accessibilityHint="Opens the artwork"
      accessibilityActions={deferred && artwork.imageUrl ? [{ name: 'loadPicture', label: 'Load picture' }] : undefined}
      onAccessibilityAction={(e) => {
        if (e.nativeEvent.actionName === 'loadPicture') setLoadRequested(true);
      }}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: t.colors.surface,
          borderColor: t.colors.border,
          borderWidth: t.borderWidth,
          borderRadius: t.radius,
          padding: t.space.s,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <ArtworkImage
        uri={artwork.imageUrl}
        aspectRatio={artwork.imageAspectRatio}
        label={pictureLabel(artwork)}
        deferred={deferred}
        maxHeight={260}
      />
      <View style={{ paddingHorizontal: t.space.xs, paddingTop: t.space.s, paddingBottom: t.space.xs }}>
        <Text style={[styles.title, { color: t.colors.text, fontSize: t.font.title }]}>{artwork.title}</Text>
        <Text style={{ color: t.colors.textSecondary, fontSize: t.font.body, marginTop: t.space.xs }}>{artist}</Text>
      </View>
    </Pressable>
  );
}

export const ArtworkCard = memo(ArtworkCardInner);

const styles = StyleSheet.create({
  card: { overflow: 'hidden' },
  title: { fontWeight: '700' },
});
