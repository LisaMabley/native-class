import { useState } from 'react';
import { Pressable, StyleSheet, TextInput } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { Confetti } from './confetti';
import { LiquidSphere } from './liquid-sphere';
import { ShoppingRow } from './shopping-row';
import { useShoppingList } from './use-shopping-list';

export function ShoppingScreen() {
  const theme = useTheme();
  const { items, completions, add, toggle, remove } = useShoppingList();
  const [draft, setDraft] = useState('');

  function submit() {
    add(draft);
    setDraft('');
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ThemedText type="subtitle">Shopping</ThemedText>

        <LiquidSphere
          ticked={items.filter((item) => item.done).length}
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
            <ThemedText style={styles.empty} themeColor="textSecondary">
              Your list is empty
            </ThemedText>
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
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    gap: Spacing.three,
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
