import { useMutation } from 'convex/react';
import { useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, StyleSheet, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Fonts, MaxScreenWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { api } from '../../../convex/_generated/api';
import { useHousehold } from './household-context';

/** "VRNQAV9F" as "VRNQ AV9F", easier to read aloud. */
function formatCode(code: string): string {
  return `${code.slice(0, 4)} ${code.slice(4)}`;
}

const JOIN_TITLE = 'Join this household?';
const JOIN_MESSAGE = 'Your current list will be replaced by the household’s list.';

function minutesFrom(milliseconds: number): string {
  const minutes = Math.max(1, Math.ceil(milliseconds / 60_000));
  return minutes === 1 ? '1 minute' : `${minutes} minutes`;
}

export function SettingsScreen() {
  const theme = useTheme();
  const { key, inviteCode, switchTo } = useHousehold();
  const join = useMutation(api.households.join);
  const [code, setCode] = useState('');
  const [joining, setJoining] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  // Web only: Alert.alert with buttons does nothing there, so the card asks instead.
  const [confirming, setConfirming] = useState(false);

  async function joinHousehold() {
    setConfirming(false);
    setJoining(true);
    setMessage(null);
    try {
      const result = await join({ key, code });
      if (result.status === 'joined') {
        await switchTo(result.key);
        setCode('');
        setMessage('Joined. You now share this household’s list.');
      } else if (result.status === 'not-found') {
        setMessage('No household has that code. Check it and try again.');
      } else {
        setMessage(`Too many tries. Try again in ${minutesFrom(result.retryAfter)}.`);
      }
    } catch {
      setMessage('Could not join. Check your connection and try again.');
    } finally {
      setJoining(false);
    }
  }

  function confirmJoin() {
    if (code.trim() === '' || joining) return;
    if (Platform.OS === 'web') {
      setMessage(null);
      setConfirming(true);
      return;
    }
    Alert.alert(JOIN_TITLE, JOIN_MESSAGE, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Join', onPress: joinHousehold },
    ]);
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ThemedText type="subtitle">Settings</ThemedText>

        <ThemedView type="backgroundElement" style={styles.card}>
          <ThemedText type="smallBold">Invite code</ThemedText>
          {inviteCode ? (
            <ThemedText
              selectable
              accessibilityLabel={`Invite code ${inviteCode.split('').join(' ')}`}
              style={styles.code}>
              {formatCode(inviteCode)}
            </ThemedText>
          ) : (
            <ActivityIndicator style={styles.codeLoading} />
          )}
          <ThemedText type="small" themeColor="textSecondary">
            Someone in your household types this code on their phone to share your list.
          </ThemedText>
        </ThemedView>

        <ThemedView type="backgroundElement" style={styles.card}>
          <ThemedText type="smallBold">Join a household</ThemedText>
          <ThemedView type="backgroundElement" style={styles.joinRow}>
            <TextInput
              value={code}
              onChangeText={setCode}
              placeholder="Invite code"
              placeholderTextColor={theme.textSecondary}
              accessibilityLabel="Invite code to join"
              autoCapitalize="characters"
              autoCorrect={false}
              returnKeyType="go"
              onSubmitEditing={confirmJoin}
              style={[styles.input, { color: theme.text, backgroundColor: theme.background }]}
            />
            <Pressable
              onPress={confirmJoin}
              disabled={joining}
              accessibilityRole="button"
              accessibilityState={{ disabled: joining }}
              style={({ pressed }) => [
                styles.joinButton,
                { backgroundColor: theme.backgroundSelected },
                (pressed || joining) && styles.pressed,
              ]}>
              <ThemedText type="smallBold">Join</ThemedText>
            </Pressable>
          </ThemedView>
          {confirming ? (
            <ThemedView style={styles.confirm} accessibilityLiveRegion="assertive">
              <ThemedText type="smallBold">{JOIN_TITLE}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {JOIN_MESSAGE}
              </ThemedText>
              <ThemedView style={styles.confirmButtons}>
                <Pressable
                  onPress={() => setConfirming(false)}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.confirmButton, pressed && styles.pressed]}>
                  <ThemedText type="smallBold">Cancel</ThemedText>
                </Pressable>
                <Pressable
                  onPress={joinHousehold}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.confirmButton,
                    { backgroundColor: theme.backgroundSelected },
                    pressed && styles.pressed,
                  ]}>
                  <ThemedText type="smallBold">Join</ThemedText>
                </Pressable>
              </ThemedView>
            </ThemedView>
          ) : null}
          {message ? (
            <ThemedText type="small" accessibilityLiveRegion="polite">
              {message}
            </ThemedText>
          ) : null}
        </ThemedView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    width: '100%',
    maxWidth: MaxScreenWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    gap: Spacing.three,
  },
  card: {
    padding: Spacing.three,
    borderRadius: Spacing.three,
    gap: Spacing.two,
  },
  code: {
    fontFamily: Fonts.mono,
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: 2,
  },
  codeLoading: {
    alignSelf: 'flex-start',
    height: 40,
  },
  joinRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + Spacing.one,
    borderRadius: Spacing.three,
  },
  joinButton: {
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.three,
  },
  pressed: {
    opacity: 0.7,
  },
  confirm: {
    padding: Spacing.three,
    borderRadius: Spacing.three,
    gap: Spacing.two,
  },
  confirmButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.two,
  },
  confirmButton: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.three,
  },
});
