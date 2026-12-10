// screens/SettingsScreen.tsx – C5 / D11: the controls of control → state → style.
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DataSourceNote, ScreenTitle } from '../components/Common';
import { useSettings, useTheme } from '../hooks/useSettings';

type RowProps = { title: string; description: string; value: boolean; onChange: (v: boolean) => void };

/** The whole row is the target, not only the small switch (Raili, Mikko's thumb). */
function SettingRow({ title, description, value, onChange }: RowProps) {
  const t = useTheme();
  return (
    <Pressable
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityLabel={title}
      accessibilityHint={description}
      accessibilityState={{ checked: value }}
      style={({ pressed }) => [
        styles.row,
        {
          gap: t.space.m,
          padding: t.space.m,
          minHeight: t.minTouch + 24,
          backgroundColor: t.colors.surface,
          borderColor: t.colors.border,
          borderWidth: t.borderWidth,
          borderRadius: t.radius,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <View style={styles.rowText}>
        <Text style={{ color: t.colors.text, fontSize: t.font.large, fontWeight: '700' }}>{title}</Text>
        <Text style={{ color: t.colors.textSecondary, fontSize: t.font.body, marginTop: t.space.xs }}>{description}</Text>
        <Text style={{ color: t.colors.text, fontSize: t.font.body, fontWeight: '700', marginTop: t.space.xs }}>
          {value ? 'On' : 'Off'}
        </Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        // The row already speaks for the switch.
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        trackColor={{ false: '#767577', true: t.colors.primary }}
        thumbColor={t.name === 'highContrast' ? '#FFFFFF' : undefined}
        ios_backgroundColor="#767577"
      />
    </Pressable>
  );
}

export function SettingsScreen() {
  const t = useTheme();
  const { settings, setHighContrast, setDataSaver, saveFailed } = useSettings();

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.flex, { backgroundColor: t.colors.background }]}>
      <ScrollView contentContainerStyle={{ padding: t.space.m, gap: t.space.m }}>
        <ScreenTitle subtitle="Changes apply at once and are kept after a restart.">Settings</ScreenTitle>
        <SettingRow
          title="High contrast"
          description="White text on black, yellow buttons and thicker borders."
          value={settings.highContrast}
          onChange={setHighContrast}
        />
        <SettingRow
          title="Data saver"
          description="Pictures in search results load only when you tap them."
          value={settings.dataSaver}
          onChange={setDataSaver}
        />
        {saveFailed && (
          <Text accessibilityLiveRegion="polite" style={{ color: t.colors.danger, fontSize: t.font.body }}>
            The setting works now but could not be stored. It may be off again after a restart.
          </Text>
        )}
        <Text style={{ color: t.colors.textSecondary, fontSize: t.font.body }}>
          Text size follows your phone’s settings. Pocket Gallery works with the largest size.
        </Text>
        <DataSourceNote />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center' },
  rowText: { flex: 1 },
});
