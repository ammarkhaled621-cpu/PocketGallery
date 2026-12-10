// screens/ArtworkDetailScreen.tsx – C2 detail, C3 save/remove, E1 entry to Comfort view.
// Order (D5): picture → title, artist, date → Save → facts → longer texts → museum link → source.
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton } from '../components/AppButton';
import { ArtworkImage } from '../components/ArtworkImage';
import { BackButton, DataSourceNote, OfflineBanner } from '../components/Common';
import { artistText, pictureLabel } from '../components/labels';
import { StatusView } from '../components/StatusView';
import { friendlyError } from '../hooks/errorMessages';
import { useArtworkDetail } from '../hooks/useArtworkDetail';
import { useIsOffline } from '../hooks/useNetworkStatus';
import { useSavedArtwork } from '../hooks/useSavedArtworks';
import { useTheme } from '../hooks/useSettings';
import { useToast } from '../hooks/useToast';
import type { RootScreenProps } from '../navigation/types';

export function ArtworkDetailScreen({ route, navigation }: RootScreenProps<'ArtworkDetail'>) {
  const { id, preview } = route.params;
  const t = useTheme();
  const offline = useIsOffline();
  const toast = useToast();
  const { summary, detail, status, errorKind, source, retry } = useArtworkDetail(id, preview);
  const saved = useSavedArtwork(id);

  const goBack = () => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Tabs', { screen: 'Search' }));

  // Nothing to show at all yet (opened without a preview and still loading / failed).
  if (!summary) {
    const e = errorKind ? friendlyError(errorKind, 'artwork') : null;
    return (
      <SafeAreaView style={[styles.flex, { backgroundColor: t.colors.background, padding: t.space.m }]}>
        <BackButton onPress={goBack} />
        {status === 'error' && e ? (
          <StatusView kind="error" title={e.title} message={e.message} actionLabel={errorKind === 'notFound' ? undefined : 'Try again'} onAction={retry} secondaryLabel="Back" onSecondary={goBack} />
        ) : (
          <StatusView kind="loading" message="Loading the artwork…" />
        )}
      </SafeAreaView>
    );
  }

  // Prefer the copy on the phone: it opens offline and costs no data.
  const imageUri = saved.localImageUri ?? summary.imageUrl;
  const artist = artistText(summary.creator);
  const openComfortView = () => {
    if (!imageUri) return;
    navigation.navigate('ComfortView', {
      uri: imageUri,
      title: summary.title,
      creator: summary.creator,
      aspectRatio: summary.imageAspectRatio,
    });
  };
  const openMuseumPage = () => {
    if (!detail?.webUrl) return;
    Linking.openURL(detail.webUrl).catch(() => toast({ message: 'Could not open the museum page.' }));
  };

  const text = { color: t.colors.text, fontSize: t.font.body, lineHeight: t.font.body * 1.4 };
  const sectionTitle = { color: t.colors.text, fontSize: t.font.large, fontWeight: '700' as const, marginTop: t.space.l, marginBottom: t.space.s };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.flex, { backgroundColor: t.colors.background }]}>
      <View style={{ paddingHorizontal: t.space.m }}>
        <BackButton onPress={goBack} />
      </View>
      <ScrollView contentContainerStyle={{ padding: t.space.m, paddingTop: t.space.xs, paddingBottom: t.space.xl * 3 }}>
        {offline && source !== 'network' && (
          <OfflineBanner message={source === 'saved' ? 'Showing your saved copy.' : 'Some details may be missing.'} />
        )}

        {/* 1. The picture, biggest thing on the screen (hierarchy). A tap opens Comfort view. */}
        {/* accessible={false}: the screen reader reads the picture's own label and uses the button below. */}
        <Pressable onPress={openComfortView} accessible={false} disabled={!imageUri}>
          <ArtworkImage uri={imageUri} aspectRatio={summary.imageAspectRatio} label={pictureLabel(summary)} maxHeight={420} />
        </Pressable>
        {imageUri && (
          <AppButton
            label="View full screen"
            icon="expand"
            variant="secondary"
            onPress={openComfortView}
            accessibilityHint="Shows the picture on its own, as big as the screen allows"
            style={{ marginTop: t.space.s }}
          />
        )}

        {/* 2. What it is and who made it. */}
        <Text accessibilityRole="header" style={{ color: t.colors.text, fontSize: t.font.heading, fontWeight: '800', marginTop: t.space.l }}>
          {summary.title}
        </Text>
        <Text style={[text, { fontSize: t.font.large, marginTop: t.space.xs }]}>{artist}</Text>
        {detail?.creationDate ? <Text style={[text, { color: t.colors.textSecondary }]}>{detail.creationDate}</Text> : null}

        {/* 3. Save / remove: a big button with a word (D6). */}
        <AppButton
          label={saved.isSaved ? 'Saved – tap to remove' : 'Save'}
          icon={saved.isSaved ? 'heart' : 'heart-outline'}
          variant={saved.isSaved ? 'secondary' : 'primary'}
          busy={saved.busy}
          accessibilityLabel={saved.isSaved ? 'Saved. Remove from saved works' : 'Save to saved works'}
          onPress={() => (saved.isSaved ? saved.unsave(summary.title) : saved.save(detail ?? summary))}
          style={{ marginTop: t.space.l }}
        />

        {/* 4. Facts. Only facts that exist are shown (C2). */}
        {status === 'loading' && !detail && <StatusView kind="loading" message="Loading details…" />}
        {status === 'error' && !detail && errorKind && (
          <StatusView
            kind="error"
            title={friendlyError(errorKind, 'artwork').title}
            message={friendlyError(errorKind, 'artwork').message}
            actionLabel={errorKind === 'notFound' ? undefined : 'Try again'}
            onAction={retry}
          />
        )}

        {detail && detail.facts.length > 0 && (
          <View>
            <Text accessibilityRole="header" style={sectionTitle}>Facts</Text>
            {detail.facts.map((f) => (
              <View key={f.label} accessible style={{ marginBottom: t.space.m }}>
                <Text style={{ color: t.colors.textSecondary, fontSize: t.font.small, fontWeight: '700' }}>{f.label}</Text>
                <Text style={text}>{f.value}</Text>
              </View>
            ))}
          </View>
        )}
        {detail?.description ? (
          <View>
            <Text accessibilityRole="header" style={sectionTitle}>About the work</Text>
            <Text style={text}>{detail.description}</Text>
          </View>
        ) : null}
        {detail?.didYouKnow ? (
          <View>
            <Text accessibilityRole="header" style={sectionTitle}>Did you know?</Text>
            <Text style={text}>{detail.didYouKnow}</Text>
          </View>
        ) : null}
        {detail?.webUrl ? (
          <AppButton
            label="Open on clevelandart.org"
            icon="open-outline"
            variant="secondary"
            onPress={openMuseumPage}
            accessibilityHint="Opens the museum's web page in the browser"
            style={{ marginTop: t.space.l }}
          />
        ) : null}
        <DataSourceNote />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 } });
