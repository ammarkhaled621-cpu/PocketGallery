// screens/ComfortViewScreen.tsx – E1, Raili's Comfort view: the picture alone, as big as the screen allows,
// on black, with one big labelled Close button in thumb reach at the bottom.
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton } from '../components/AppButton';
import { ArtworkImage } from '../components/ArtworkImage';
import { pictureLabel } from '../components/labels';
import { useTheme } from '../hooks/useSettings';
import type { RootScreenProps } from '../navigation/types';

export function ComfortViewScreen({ route, navigation }: RootScreenProps<'ComfortView'>) {
  const { uri, title, creator, aspectRatio } = route.params;
  const t = useTheme();

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" />
      <View style={styles.imageArea}>
        <View style={{ width: '100%', maxHeight: '100%', aspectRatio: aspectRatio && aspectRatio > 0 ? aspectRatio : 1 }}>
          <ArtworkImage uri={uri} aspectRatio={aspectRatio} label={pictureLabel({ title, creator })} contentFit="contain" />
        </View>
      </View>
      <View style={{ padding: t.space.m }}>
        <AppButton
          label="Close full screen"
          icon="close"
          variant="onDark"
          onPress={() => navigation.goBack()}
          accessibilityHint="Goes back to the artwork details"
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000000' },
  imageArea: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
