// screens/SavedScreen.tsx – C3 saved works from SQLite; open offline; remove with Undo (D6).
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton } from '../components/AppButton';
import { ArtworkImage } from '../components/ArtworkImage';
import { DataSourceNote, ScreenTitle } from '../components/Common';
import { artistText, pictureLabel } from '../components/labels';
import { StatusView } from '../components/StatusView';
import { useSavedList, type SavedItem } from '../hooks/useSavedArtworks';
import { useSettings, useTheme } from '../hooks/useSettings';
import type { TabScreenProps } from '../navigation/types';

export function SavedScreen({ navigation }: TabScreenProps<'Saved'>) {
  const t = useTheme();
  const { settings } = useSettings();
  const { items, status, remove } = useSavedList();

  // The detail screen finds the local picture copy itself (useSavedArtwork), so pass the plain summary.
  const open = (item: SavedItem) =>
    navigation.navigate('ArtworkDetail', {
      id: item.id,
      preview: {
        id: item.id,
        title: item.title,
        creator: item.creator,
        imageUrl: item.imageUrl,
        imageAspectRatio: item.imageAspectRatio,
      },
    });

  const renderItem = ({ item }: { item: SavedItem }) => {
    const artist = artistText(item.creator);
    return (
      <View
        style={{
          backgroundColor: t.colors.surface,
          borderColor: t.colors.border,
          borderWidth: t.borderWidth,
          borderRadius: t.radius,
          padding: t.space.s,
        }}
      >
        <Pressable
          onPress={() => open(item)}
          accessibilityRole="button"
          accessibilityLabel={`${item.title}, ${artist}`}
          accessibilityHint="Opens the artwork"
          style={({ pressed }) => [styles.row, { gap: t.space.m, opacity: pressed ? 0.8 : 1 }]}
        >
          <View style={styles.thumb}>
            <ArtworkImage
              uri={item.localImageUri ?? item.imageUrl}
              aspectRatio={1}
              contentFit="cover"
              label={pictureLabel(item)}
              // A picture stored on the phone costs no data; a remote one waits for a tap with Data saver.
              deferred={settings.dataSaver && !item.localImageUri}
            />
          </View>
          <View style={styles.text}>
            <Text style={{ color: t.colors.text, fontSize: t.font.large, fontWeight: '700' }}>{item.title}</Text>
            <Text style={{ color: t.colors.textSecondary, fontSize: t.font.body, marginTop: t.space.xs }}>{artist}</Text>
          </View>
        </Pressable>
        <AppButton
          label="Remove"
          icon="trash-outline"
          variant="danger"
          accessibilityLabel={`Remove ${item.title} from saved works`}
          onPress={() => remove(item.id, item.title)}
          style={{ marginTop: t.space.s }}
        />
      </View>
    );
  };

  const empty =
    status === 'loading' ? (
      <StatusView kind="loading" message="Opening your saved works…" />
    ) : status === 'error' ? (
      <StatusView
        kind="error"
        title="Saved works could not be opened"
        message="Close the app and open it again. Your saved works are kept on the phone."
      />
    ) : (
      <StatusView
        kind="empty"
        title="No saved works yet"
        message="Open an artwork and tap Save. Saved works open even without a network."
        secondaryLabel="Go to Search"
        onSecondary={() => navigation.navigate('Search')}
      />
    );

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.flex, { backgroundColor: t.colors.background }]}>
      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        ListHeaderComponent={
          <ScreenTitle
            subtitle={items.length > 0 ? `${items.length} saved · open without a network` : undefined}
          >
            Saved works
          </ScreenTitle>
        }
        ListEmptyComponent={empty}
        ListFooterComponent={items.length > 0 ? <DataSourceNote /> : undefined}
        ItemSeparatorComponent={() => <View style={{ height: t.space.m }} />}
        // Room at the bottom so the Undo bar never covers the last Remove button.
        contentContainerStyle={{ padding: t.space.m, paddingBottom: 160 }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center' },
  thumb: { width: 96 },
  text: { flex: 1 },
});
