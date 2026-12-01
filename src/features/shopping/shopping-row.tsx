import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import type { ShoppingItem } from './use-shopping-list';

type Props = {
  item: ShoppingItem;
  onToggle: (id: ShoppingItem['id']) => void;
  onRemove: (id: ShoppingItem['id']) => void;
};

export function ShoppingRow({ item, onToggle, onRemove }: Props) {
  const theme = useTheme();

  return (
    <ThemedView type="backgroundElement" style={styles.row}>
      <Pressable
        onPress={() => onToggle(item.id)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: item.done }}
        accessibilityLabel={item.name}
        style={({ pressed }) => [styles.toggle, pressed && styles.pressed]}>
        <SymbolView
          name={
            item.done
              ? { ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }
              : { ios: 'circle', android: 'radio_button_unchecked', web: 'radio_button_unchecked' }
          }
          tintColor={item.done ? theme.textSecondary : theme.text}
          size={24}
        />
        <ThemedText
          style={[styles.name, item.done && styles.doneName]}
          themeColor={item.done ? 'textSecondary' : 'text'}>
          {item.name}
        </ThemedText>
      </Pressable>
      <Pressable
        onPress={() => onRemove(item.id)}
        accessibilityRole="button"
        accessibilityLabel={`Remove ${item.name}`}
        hitSlop={Spacing.two}
        style={({ pressed }) => [styles.remove, pressed && styles.pressed]}>
        <SymbolView
          name={{ ios: 'trash', android: 'delete', web: 'delete' }}
          tintColor={theme.textSecondary}
          size={20}
        />
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.5,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Spacing.three,
  },
  toggle: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingLeft: Spacing.three,
    paddingVertical: Spacing.three,
  },
  name: {
    flex: 1,
  },
  doneName: {
    textDecorationLine: 'line-through',
  },
  remove: {
    padding: Spacing.three,
  },
});
