// screens/SearchScreen.tsx – C1 search with results, C4 states, C8 careful API use, E2 Data saver.
// Layout and wording only: the state lives in useArtworkSearch, the data in api/.
import { Ionicons } from '@expo/vector-icons';
import { useCallback } from 'react';
import { FlatList, Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PAGE_SIZE } from '../api/museum';
import type { ArtworkSummary } from '../api/types';
import { AppButton } from '../components/AppButton';
import { ArtworkCard } from '../components/ArtworkCard';
import { DataSourceNote, OfflineBanner, ScreenTitle } from '../components/Common';
import { StatusView } from '../components/StatusView';
import { friendlyError } from '../hooks/errorMessages';
import { MIN_QUERY_LENGTH, useArtworkSearch } from '../hooks/useArtworkSearch';
import { useIsOffline } from '../hooks/useNetworkStatus';
import { useSettings, useTheme } from '../hooks/useSettings';
import type { TabScreenProps } from '../navigation/types';

/** One-tap ideas so Raili does not have to type much. */
const SUGGESTIONS = ['cat', 'flowers', 'portrait', 'horse', 'sea'];

export function SearchScreen({ navigation }: TabScreenProps<'Search'>) {
  const t = useTheme();
  const { settings } = useSettings();
  const offline = useIsOffline();
  const search = useArtworkSearch();

  const openArtwork = useCallback(
    (artwork: ArtworkSummary) => navigation.navigate('ArtworkDetail', { id: artwork.id, preview: artwork }),
    [navigation],
  );

  const renderItem = useCallback(
    ({ item }: { item: ArtworkSummary }) => (
      <ArtworkCard artwork={item} dataSaver={settings.dataSaver} onOpen={openArtwork} />
    ),
    [settings.dataSaver, openArtwork],
  );

  const header = (
    <View>
      <ScreenTitle>Search</ScreenTitle>
      <Text nativeID="searchLabel" style={{ color: t.colors.text, fontSize: t.font.body, fontWeight: '700', marginBottom: t.space.xs }}>
        Search the museum’s collection
      </Text>
      <View
        style={[
          styles.inputRow,
          { borderColor: t.colors.border, borderWidth: Math.max(2, t.borderWidth), borderRadius: t.radius, backgroundColor: t.colors.surface },
        ]}
      >
        <Ionicons name="search" size={24} color={t.colors.textSecondary} style={{ marginLeft: t.space.m }} />
        <TextInput
          value={search.query}
          onChangeText={search.setQuery}
          onSubmitEditing={search.submit}
          placeholder="e.g. cat, flowers, Monet"
          placeholderTextColor={t.colors.textSecondary}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
          accessibilityLabel="Search artworks"
          accessibilityLabelledBy="searchLabel"
          accessibilityHint="Results appear after you stop typing"
          style={[styles.input, { color: t.colors.text, fontSize: t.font.large, minHeight: t.minTouch, paddingHorizontal: t.space.s }]}
        />
        {search.query.length > 0 && (
          <Pressable
            onPress={search.clear}
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            hitSlop={6}
            style={[styles.clear, { minHeight: t.minTouch, paddingHorizontal: t.space.m }]}
          >
            <Text style={{ color: t.colors.primary, fontSize: t.font.body, fontWeight: '700' }}>Clear</Text>
          </Pressable>
        )}
      </View>

      <View style={{ marginTop: t.space.m }}>
        {offline && <OfflineBanner message="Search needs a network. Your saved works still open." />}
        {search.status === 'success' && (
          <Text accessibilityLiveRegion="polite" style={{ color: t.colors.textSecondary, fontSize: t.font.body, marginBottom: t.space.s }}>
            Showing {search.items.length} of {search.total} results for “{search.resultsFor}”
          </Text>
        )}
      </View>
    </View>
  );

  const body = (() => {
    switch (search.status) {
      case 'idle':
        return (
          <View>
            <StatusView
              kind="info"
              title="Find art from the Cleveland Museum of Art"
              message="Type a word above, or try one of these:"
            />
            <View style={[styles.chips, { gap: t.space.s }]}>
              {SUGGESTIONS.map((word) => (
                <AppButton
                  key={word}
                  label={word}
                  variant="secondary"
                  accessibilityLabel={`Search for ${word}`}
                  onPress={() => {
                    Keyboard.dismiss();
                    search.setQuery(word);
                  }}
                />
              ))}
            </View>
          </View>
        );
      case 'tooShort':
        return <StatusView kind="info" title={`Type at least ${MIN_QUERY_LENGTH} letters`} message="Then the search starts by itself." />;
      case 'loading':
        return <StatusView kind="loading" message="Searching the collection…" />;
      case 'empty':
        return (
          <StatusView
            kind="empty"
            title={`No artworks found for “${search.resultsFor}”`}
            message="Check the spelling or try a simpler word, such as “cat” or “tree”."
            secondaryLabel="Clear search"
            onSecondary={search.clear}
          />
        );
      case 'error': {
        const e = friendlyError(search.errorKind ?? 'offline', 'search');
        return (
          <StatusView
            kind="error"
            title={e.title}
            message={e.message}
            actionLabel="Try again"
            onAction={search.retry}
            secondaryLabel="Open saved works"
            onSecondary={() => navigation.navigate('Saved')}
          />
        );
      }
      default:
        return undefined;
    }
  })();

  const footer = (
    <View style={{ paddingTop: t.space.m }}>
      {search.status === 'success' && search.hasMore && search.moreStatus !== 'error' && (
        <AppButton
          label={search.moreStatus === 'loading' ? 'Loading more…' : 'Load more results'}
          onPress={search.loadMore}
          busy={search.moreStatus === 'loading'}
          variant="secondary"
          accessibilityHint={`Loads the next ${Math.min(PAGE_SIZE, search.total - search.items.length)} results`}
        />
      )}
      {search.moreStatus === 'error' && (
        <StatusView
          kind="error"
          title={friendlyError(search.moreErrorKind ?? 'offline', 'more').title}
          message="The results you already have stay here."
          actionLabel="Try again"
          onAction={search.loadMore}
        />
      )}
      {search.status === 'success' && !search.hasMore && (
        <Text style={{ color: t.colors.textSecondary, fontSize: t.font.body, textAlign: 'center' }}>
          That’s all {search.total} results.
        </Text>
      )}
      <DataSourceNote />
    </View>
  );

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.flex, { backgroundColor: t.colors.background }]}>
      <FlatList
        data={search.status === 'success' ? search.items : []}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        ListHeaderComponent={header}
        ListEmptyComponent={body}
        ListFooterComponent={footer}
        ItemSeparatorComponent={() => <View style={{ height: t.space.m }} />}
        contentContainerStyle={{ padding: t.space.m, paddingBottom: t.space.xl }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        initialNumToRender={4}
        windowSize={7}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  inputRow: { flexDirection: 'row', alignItems: 'center' },
  input: { flex: 1 },
  clear: { justifyContent: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
});
