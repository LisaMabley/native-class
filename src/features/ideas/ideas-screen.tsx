import { Image } from 'expo-image';
import * as Linking from 'expo-linking';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxScreenWidth, Spacing } from '@/constants/theme';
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
  // An image that fails to load is hidden; the idea still shows.
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const image = state.status === 'done' && state.image !== failedImage ? state.image : undefined;
  const link = state.status === 'done' ? state.link : undefined;

  function openLink() {
    if (link) Linking.openURL(link).catch((error) => console.warn('[ideas] could not open link', error));
  }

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
              {image && (
                <Image
                  source={image}
                  style={styles.image}
                  contentFit="cover"
                  transition={200}
                  accessibilityIgnoresInvertColors
                  onError={() => setFailedImage(image)}
                />
              )}
              {state.status === 'done' && (
                <ThemedText style={styles.idea} selectable>
                  {state.idea}
                </ThemedText>
              )}
              {state.status === 'error' && (
                <ThemedText themeColor="textSecondary" style={styles.centered}>
                  My mind is a blank. I could not make a thinking.
                </ThemedText>
              )}
              {state.status === 'limited' && (
                <ThemedText themeColor="textSecondary" style={styles.centered}>
                  That&apos;s all the ideas for today. Try again tomorrow!
                </ThemedText>
              )}
            </ThemedView>
          )}

          {(state.status === 'done' || state.status === 'error') && (
            <ThemedView style={styles.actions}>
              <Pressable
                onPress={() => request(state.topic)}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.actionButton,
                  { backgroundColor: theme.text },
                  pressed && styles.dimmed,
                ]}>
                <ThemedText type="smallBold" themeColor="background">
                  {state.status === 'error' ? 'Try again' : 'New idea'}
                </ThemedText>
              </Pressable>
              {link && (
                <Pressable
                  onPress={openLink}
                  accessibilityRole="link"
                  accessibilityHint="Opens outside the app"
                  style={({ pressed }) => [
                    styles.actionButton,
                    { backgroundColor: theme.backgroundSelected },
                    pressed && styles.dimmed,
                  ]}>
                  <ThemedText type="smallBold">Learn more</ThemedText>
                </Pressable>
              )}
            </ThemedView>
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
  // The limit goes on the scroll content, not the scroll view, so the scrollbar stays at the window edge.
  content: {
    width: '100%',
    maxWidth: MaxScreenWidth,
    alignSelf: 'center',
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
    gap: Spacing.three,
    padding: Spacing.four,
    borderRadius: Spacing.four,
  },
  image: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: Spacing.three,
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
  actions: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  actionButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.three,
    borderRadius: Spacing.three,
  },
});
