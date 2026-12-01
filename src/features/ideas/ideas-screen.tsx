import { ActivityIndicator, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import type { Topic } from './topics';
import { useIdea } from './use-idea';

const BUTTONS: { topic: Topic; label: string }[] = [
  { topic: 'dinner', label: 'Dinner picker' },
  { topic: 'family', label: 'Things to do as a family' },
  { topic: 'gd', label: 'Random GD Level' },
];

export function IdeasScreen() {
  const theme = useTheme();
  const { state, request } = useIdea();
  const activeTopic = state.status === 'idle' ? null : state.topic;
  const loading = state.status === 'loading';

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ScrollView contentContainerStyle={styles.content}>
          <ThemedText type="subtitle">Idea jar</ThemedText>

          <ThemedView style={styles.buttons}>
            {BUTTONS.map(({ topic, label }) => (
              <Pressable
                key={topic}
                onPress={() => request(topic)}
                disabled={loading}
                accessibilityRole="button"
                accessibilityState={{ selected: activeTopic === topic, disabled: loading }}
                style={({ pressed }) => [
                  styles.topicButton,
                  {
                    backgroundColor:
                      activeTopic === topic ? theme.backgroundSelected : theme.backgroundElement,
                  },
                  (pressed || (loading && activeTopic !== topic)) && styles.dimmed,
                ]}>
                <ThemedText type="default">{label}</ThemedText>
              </Pressable>
            ))}
          </ThemedView>

          {state.status !== 'idle' && (
            <ThemedView
              type="backgroundElement"
              style={styles.card}
              accessibilityLiveRegion="polite">
              {state.status === 'loading' && <ActivityIndicator color={theme.text} />}
              {state.status === 'done' && (
                <ThemedText style={styles.idea} selectable>
                  {state.idea}
                </ThemedText>
              )}
              {state.status === 'error' && (
                <ThemedText themeColor="textSecondary" style={styles.centered}>
                  Could not get an idea. Check your connection and try again.
                </ThemedText>
              )}
            </ThemedView>
          )}

          {(state.status === 'done' || state.status === 'error') && (
            <Pressable
              onPress={() => request(state.topic)}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.againButton,
                { backgroundColor: theme.text },
                pressed && styles.dimmed,
              ]}>
              <ThemedText type="smallBold" themeColor="background">
                {state.status === 'error' ? 'Try again' : 'Give me another one'}
              </ThemedText>
            </Pressable>
          )}
        </ScrollView>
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
  },
  content: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.three,
    gap: Spacing.three,
  },
  buttons: {
    gap: Spacing.two,
  },
  topicButton: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    borderRadius: Spacing.three,
  },
  dimmed: {
    opacity: 0.6,
  },
  card: {
    minHeight: 120,
    justifyContent: 'center',
    padding: Spacing.four,
    borderRadius: Spacing.four,
  },
  idea: {
    fontSize: 22,
    lineHeight: 30,
    fontWeight: 600,
    textAlign: 'center',
  },
  centered: {
    textAlign: 'center',
  },
  againButton: {
    alignItems: 'center',
    paddingVertical: Spacing.three,
    borderRadius: Spacing.three,
  },
});
