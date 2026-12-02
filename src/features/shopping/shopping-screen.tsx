import { useState } from 'react';
import { Pressable, StyleSheet, TextInput } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxScreenWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { Confetti } from './confetti';
import { LiquidSphere } from './liquid-sphere';
import { ShoppingRow } from './shopping-row';
import { useShoppingList } from './use-shopping-list';

export function ShoppingScreen() {
  const theme = useTheme();
  const { items, loaded, completions, add, toggle, remove } = useShoppingList();
  const [draft, setDraft] = useState('');
  const ticked = items.filter((item) => item.done).length;
  const open = items.length - ticked;

  function submit() {
    add(draft);
    setDraft('');
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ThemedView style={styles.header}>
          <ThemedText type="subtitle">Shopping</ThemedText>
          <ThemedText
            themeColor="textSecondary"
            accessibilityLabel={`${open} open ${open === 1 ? 'item' : 'items'}`}
            style={styles.openCount}>
            {open}
          </ThemedText>
        </ThemedView>

        <LiquidSphere
          ticked={ticked}
          total={items.length}
          completions={completions}
        />

        <ThemedView style={styles.addRow}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Add an item"
            placeholderTextColor={theme.textSecondary}
            accessibilityLabel="Item name"
            returnKeyType="done"
            submitBehavior="submit"
            onSubmitEditing={submit}
            autoCapitalize="sentences"
            style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundElement }]}
          />
          <Pressable
            onPress={submit}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.addButton,
              { backgroundColor: theme.backgroundSelected },
              pressed && styles.pressed,
            ]}>
            <ThemedText type="smallBold">Add</ThemedText>
          </Pressable>
        </ThemedView>

        <Animated.FlatList
          data={items}
          keyExtractor={(item) => item.id}
          itemLayoutAnimation={LinearTransition}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            // Nothing while the list loads from Convex, so it never claims to be empty when it is not.
            loaded ? (
              <ThemedText style={styles.empty} themeColor="textSecondary">
                Your list is empty
              </ThemedText>
            ) : undefined
          }
          renderItem={({ item }) => <ShoppingRow item={item} onToggle={toggle} onRemove={remove} />}
        />
      </SafeAreaView>
      <Confetti completions={completions} />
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
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.two,
  },
  openCount: {
    fontSize: 24,
    lineHeight: 32,
    fontVariant: ['tabular-nums'],
  },
  addRow: {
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
  addButton: {
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.three,
  },
  pressed: {
    opacity: 0.7,
  },
  listContent: {
    gap: Spacing.two,
    paddingBottom: BottomTabInset + Spacing.three,
  },
  empty: {
    textAlign: 'center',
    paddingTop: Spacing.five,
  },
});
