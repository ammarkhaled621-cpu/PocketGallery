// App.tsx – start-up: prepare the database, load settings, then show the app.
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useDatabaseReady } from './src/hooks/useDatabaseReady';
import { SettingsProvider, useSettings } from './src/hooks/useSettings';
import { ToastProvider } from './src/hooks/useToast';
import { AppNavigator } from './src/navigation/AppNavigator';

function StartupMessage({ text, busy }: { text: string; busy?: boolean }) {
  return (
    <View style={styles.center} accessibilityLiveRegion="polite">
      {busy && <ActivityIndicator size="large" color="#1A1A1A" />}
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

function AfterSettings() {
  const { ready } = useSettings();
  // Wait for the stored settings so High contrast and the last search are right from the first frame.
  if (!ready) return <StartupMessage text="Opening Pocket Gallery…" busy />;
  return (
    <ToastProvider>
      <AppNavigator />
    </ToastProvider>
  );
}

export default function App() {
  const db = useDatabaseReady();

  return (
    <SafeAreaProvider>
      {db.failed ? (
        <StartupMessage text="Pocket Gallery could not open its storage on this phone. Please close the app and open it again." />
      ) : !db.ready ? (
        <StartupMessage text="Opening Pocket Gallery…" busy />
      ) : (
        <SettingsProvider>
          <AfterSettings />
        </SettingsProvider>
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: '#F6F4F0' },
  text: { fontSize: 18, color: '#1A1A1A', textAlign: 'center', marginTop: 16 },
});
