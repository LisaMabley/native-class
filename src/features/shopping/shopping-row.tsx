import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import type { ShoppingItem } from './storage';

type Props = {
  item: ShoppingItem;
  onToggle: (id: string) => void;
};

export function ShoppingRow({ item, onToggle }: Props) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={() => onToggle(item.id)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: item.done }}
      accessibilityLabel={item.name}
      style={({ pressed }) => pressed && styles.pressed}>
      <ThemedView type="backgroundElement" style={styles.row}>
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
      </ThemedView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.7,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    borderRadius: Spacing.three,
  },
  name: {
    flex: 1,
  },
  doneName: {
    textDecorationLine: 'line-through',
  },
});
