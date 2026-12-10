// components/StatusView.tsx – the shared loading / empty / error panel (C4, D8, D9).
// Every state says what is happening and, when something went wrong, what the user can do.
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../hooks/useSettings';
import { AppButton } from './AppButton';

type Props =
  | { kind: 'loading'; message: string }
  | {
      kind: 'empty' | 'error' | 'info';
      title: string;
      message?: string;
      actionLabel?: string;
      onAction?: () => void;
      secondaryLabel?: string;
      onSecondary?: () => void;
    };

export function StatusView(props: Props) {
  const t = useTheme();

  if (props.kind === 'loading') {
    return (
      <View style={[styles.box, { padding: t.space.l }]} accessibilityLiveRegion="polite">
        <ActivityIndicator size="large" color={t.colors.text} />
        <Text style={{ color: t.colors.text, fontSize: t.font.body, marginTop: t.space.m, textAlign: 'center' }}>
          {props.message}
        </Text>
      </View>
    );
  }

  const icon = props.kind === 'error' ? 'cloud-offline-outline' : props.kind === 'empty' ? 'search-outline' : 'information-circle-outline';
  const color = props.kind === 'error' ? t.colors.danger : t.colors.text;

  return (
    <View
      style={[styles.box, { padding: t.space.l }]}
      accessibilityLiveRegion={props.kind === 'error' ? 'assertive' : 'polite'}
    >
      <Ionicons name={icon} size={48} color={color} accessibilityElementsHidden importantForAccessibility="no" />
      <Text
        accessibilityRole="header"
        style={{ color, fontSize: t.font.title, fontWeight: '700', textAlign: 'center', marginTop: t.space.s }}
      >
        {props.title}
      </Text>
      {props.message ? (
        <Text style={{ color: t.colors.text, fontSize: t.font.body, textAlign: 'center', marginTop: t.space.s }}>
          {props.message}
        </Text>
      ) : null}
      {props.actionLabel && props.onAction ? (
        <AppButton label={props.actionLabel} onPress={props.onAction} icon="refresh" style={[styles.button, { marginTop: t.space.l }]} />
      ) : null}
      {props.secondaryLabel && props.onSecondary ? (
        <AppButton
          label={props.secondaryLabel}
          onPress={props.onSecondary}
          variant="secondary"
          style={[styles.button, { marginTop: t.space.s }]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center' },
  button: { alignSelf: 'stretch' },
});
